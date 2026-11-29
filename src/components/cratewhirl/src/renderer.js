// Cratewhirl renderers. WebGL draws each card as a perspective-correct quad and
// smears it in the fragment shader: several taps along the card's own motion,
// with the red and blue channels pulled apart along that motion. A Canvas 2D
// renderer draws the same poses without the smear when WebGL is unavailable.

const TEXTURE_SIZE = 512;
const SAMPLES = 9;

const VERTEX_SHADER = `
attribute vec2 aCorner;
uniform vec3 uCenter;
uniform vec3 uAxisU;
uniform vec3 uAxisV;
uniform vec2 uMargin;
uniform vec2 uViewport;
uniform float uDistance;
varying vec2 vUv;
void main() {
  vec2 uv = mix(-uMargin, 1.0 + uMargin, aCorner);
  vec3 world = uCenter + (uv.x - 0.5) * uAxisU + (0.5 - uv.y) * uAxisV;
  vUv = uv;
  float viewZ = uDistance - world.z;
  // Perspective depth: near = distance / 10, far = distance * 4.
  float clipZ = (4.1 * viewZ - 0.8 * uDistance) / 3.9;
  gl_Position = vec4(world.x * uDistance / (uViewport.x * 0.5), world.y * uDistance / (uViewport.y * 0.5), clipZ, viewZ);
}`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uBlur;
uniform vec2 uSplit;
uniform vec2 uSize;
uniform float uRadius;
uniform float uFeather;
uniform float uFlip;
uniform float uShade;
uniform float uSamples;
uniform float uDepthPass;

float coverage(vec2 uv) {
  vec2 p = (uv - 0.5) * uSize;
  vec2 q = abs(p) - (uSize * 0.5 - uRadius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  return clamp(0.5 - d / uFeather, 0.0, 1.0);
}

vec2 tap(vec2 uv, int channel) {
  float a = coverage(uv);
  vec2 t = clamp(vec2(mix(uv.x, 1.0 - uv.x, uFlip), uv.y), 0.0, 1.0);
  vec3 c = texture2D(uImage, t).rgb;
  float value = channel == 0 ? c.r : channel == 1 ? c.g : c.b;
  return vec2(value * a, a);
}

void main() {
  if (uDepthPass > 0.5) {
    // Only solid interiors own depth. Transparent corners and smear must not
    // punch invisible rectangles into cards behind them.
    if (coverage(vUv) < 0.999) discard;
    gl_FragColor = vec4(1.0);
    return;
  }
  vec2 red = vec2(0.0);
  vec2 green = vec2(0.0);
  vec2 blue = vec2(0.0);
  float taken = 0.0;
  for (int i = 0; i < ${SAMPLES}; i++) {
    if (float(i) >= uSamples) break;
    float along = uSamples > 1.0 ? float(i) / (uSamples - 1.0) - 0.5 : 0.0;
    vec2 uv = vUv - uBlur * along;
    red += tap(uv + uSplit, 0);
    green += tap(uv, 1);
    blue += tap(uv - uSplit, 2);
    taken += 1.0;
  }
  red /= taken;
  green /= taken;
  blue /= taken;
  float alpha = max(red.y, max(green.y, blue.y));
  gl_FragColor = vec4(vec3(red.x, green.x, blue.x) * uShade, alpha);
}`;

// Crops an image to the card proportion around its focal point.
export function cropImage(doc, image, aspect, focalX, focalY, size = TEXTURE_SIZE) {
  const canvas = doc.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!image || !image.naturalWidth) {
    context.fillStyle = "#3a3a40";
    context.fillRect(0, 0, size, size);
    context.strokeStyle = "#6a6a72";
    context.lineWidth = 14;
    for (let offset = -size; offset < size * 2; offset += 48) {
      context.beginPath();
      context.moveTo(offset, 0);
      context.lineTo(offset + size, size);
      context.stroke();
    }
    return canvas;
  }
  const sourceWidth = image.naturalWidth;
  const sourceHeight = image.naturalHeight;
  let cropWidth = sourceWidth;
  let cropHeight = sourceWidth / aspect;
  if (cropHeight > sourceHeight) {
    cropHeight = sourceHeight;
    cropWidth = sourceHeight * aspect;
  }
  const left = (sourceWidth - cropWidth) * focalX / 100;
  const top = (sourceHeight - cropHeight) * focalY / 100;
  // The square texture is stretched back to the card proportion when drawn.
  context.drawImage(image, left, top, cropWidth, cropHeight, 0, 0, size, size);
  return canvas;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Card shader failed to compile: ${message}`);
  }
  return shader;
}

export function createWebGLRenderer(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true, depth: true, stencil: false });
  if (!gl) return null;
  let program = null;
  let buffer = null;
  let uniforms = {};
  let anisotropy = null;
  const textures = new Map();

  function setup() {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`Card shader failed to link: ${gl.getProgramInfoLog(program)}`);
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "aCorner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    for (const name of ["uCenter", "uAxisU", "uAxisV", "uMargin", "uViewport", "uDistance", "uImage", "uBlur", "uSplit", "uSize", "uRadius", "uFeather", "uFlip", "uShade", "uSamples", "uDepthPass"]) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform1i(uniforms.uImage, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  }
  setup();

  return {
    kind: "webgl",
    lost: () => gl.isContextLost(),
    restore() {
      textures.clear();
      uniforms = {};
      setup();
    },
    setTexture(key, source) {
      let texture = textures.get(key);
      if (!texture) {
        texture = gl.createTexture();
        textures.set(key, texture);
      }
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    },
    dropTexture(key) {
      const texture = textures.get(key);
      if (texture) gl.deleteTexture(texture);
      textures.delete(key);
    },
    draw(frame) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uniforms.uViewport, frame.width, frame.height);
      gl.uniform1f(uniforms.uDistance, frame.distance);
      // Resolve opaque ownership per pixel before compositing soft edges.
      for (const depthPass of [true, false]) {
        gl.colorMask(!depthPass, !depthPass, !depthPass, !depthPass);
        gl.depthMask(depthPass);
        gl.uniform1f(uniforms.uDepthPass, depthPass ? 1 : 0);
        for (const card of frame.cards) {
          const texture = textures.get(card.texture);
          if (!texture) continue;
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.uniform3f(uniforms.uCenter, ...card.position);
          gl.uniform3f(uniforms.uAxisU, card.u[0] * card.width, card.u[1] * card.width, card.u[2] * card.width);
          gl.uniform3f(uniforms.uAxisV, card.v[0] * card.height, card.v[1] * card.height, card.v[2] * card.height);
          gl.uniform2f(uniforms.uMargin, card.margin[0], card.margin[1]);
          gl.uniform2f(uniforms.uBlur, card.blur[0], card.blur[1]);
          gl.uniform2f(uniforms.uSplit, card.split[0], card.split[1]);
          gl.uniform2f(uniforms.uSize, card.width, card.height);
          gl.uniform1f(uniforms.uRadius, card.radius);
          gl.uniform1f(uniforms.uFeather, card.feather);
          gl.uniform1f(uniforms.uFlip, card.flip ? 1 : 0);
          gl.uniform1f(uniforms.uShade, card.shade);
          gl.uniform1f(uniforms.uSamples, card.samples);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      }
    },
    destroy() {
      for (const texture of textures.values()) gl.deleteTexture(texture);
      textures.clear();
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
    },
  };
}

// Affine approximation of each projected card; no smear.
export function createCanvasRenderer(canvas) {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const textures = new Map();
  return {
    kind: "canvas",
    lost: () => false,
    restore() {},
    setTexture(key, source) {
      textures.set(key, source);
    },
    dropTexture(key) {
      textures.delete(key);
    },
    draw(frame) {
      const ratio = canvas.width / Math.max(1, frame.width);
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const card of frame.cards) {
        const source = textures.get(card.texture);
        if (!source) continue;
        const corner = (x, y) => frame.project([
          card.position[0] + (x - 0.5) * card.u[0] * card.width + (0.5 - y) * card.v[0] * card.height,
          card.position[1] + (x - 0.5) * card.u[1] * card.width + (0.5 - y) * card.v[1] * card.height,
          card.position[2] + (x - 0.5) * card.u[2] * card.width + (0.5 - y) * card.v[2] * card.height,
        ]);
        const origin = corner(card.flip ? 1 : 0, 0);
        const across = corner(card.flip ? 0 : 1, 0);
        const down = corner(card.flip ? 1 : 0, 1);
        context.setTransform(
          ratio * (across.x - origin.x) / source.width,
          ratio * (across.y - origin.y) / source.width,
          ratio * (down.x - origin.x) / source.height,
          ratio * (down.y - origin.y) / source.height,
          ratio * origin.x,
          ratio * origin.y,
        );
        context.globalAlpha = 1;
        context.filter = card.shade < 1 ? `brightness(${card.shade})` : "none";
        context.drawImage(source, 0, 0);
      }
      context.filter = "none";
    },
    destroy() {
      textures.clear();
    },
  };
}
