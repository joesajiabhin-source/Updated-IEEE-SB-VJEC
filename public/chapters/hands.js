// Curved hand animation adapted from the supplied Find Your Circle source.
export function mountChapterHands(section){
const media=matchMedia('(prefers-reduced-motion: reduce)');
const layer=document.createElement('div');layer.className='chapter-hand-scene';layer.setAttribute('aria-hidden','true');layer.innerHTML="<svg viewBox=\"0 0 1200 620\" preserveAspectRatio=\"none\" aria-hidden=\"true\"><defs>\n\n    <!-- CARD GRADIENT -->\n\n    <linearGradient id=\"cardSurface\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n        <stop offset=\"0%\" stop-color=\"#fcfbff\"/>\n        <stop offset=\"100%\" stop-color=\"#eeedf8\"/>\n    </linearGradient>\n\n    <!-- CARD SHADOW -->\n\n    <filter id=\"cardShadow\"\n            x=\"-50%\" y=\"-40%\"\n            width=\"200%\" height=\"210%\">\n\n        <feDropShadow\n            dx=\"0\"\n            dy=\"18\"\n            stdDeviation=\"15\"\n            flood-color=\"#8060ed\"\n            flood-opacity=\".23\"/>\n\n    </filter>\n\n    <!-- OPEN PALM HAND -->\n\n    <g id=\"palm\">\n\n        <path fill=\"currentColor\" d=\"\n            M-12 10\n            L-12 -3\n            C-13 -11 -22 -17 -28 -25\n            L-38 -41\n            C-43 -49 -32 -55 -27 -47\n            L-15 -33\n            L-20 -65\n            C-22 -76 -9 -78 -7 -67\n            L-2 -45\n            L1 -78\n            C2 -88 15 -87 15 -76\n            L13 -44\n            L23 -70\n            C27 -80 39 -75 35 -64\n            L27 -37\n            L39 -53\n            C45 -61 55 -53 49 -44\n            L34 -23\n            C28 -13 17 -8 13 2\n            L12 10\n            Z\"/>\n\n        <path style=\"fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round\" class=\"finger-line\" d=\"\n            M-13 -32 Q-3 -28 0 -16\n            M-7 -15 Q8 -10 17 -22\"/>\n\n    </g>\n\n\n    <!-- CORRECTED SHAKA HAND -->\n\n    <g id=\"shaka\">\n\n        <path fill=\"currentColor\" d=\"\n            M-12 10\n            L-12 -2\n            C-12 -9 -22 -13 -29 -21\n            L-52 -36\n            C-61 -42 -55 -53 -46 -49\n            L-25 -38\n            L-19 -35\n            C-25 -44 -22 -52 -15 -54\n            Q-10 -56 -5 -50\n            C-12 -62 -1 -69 6 -61\n            L10 -55\n            C5 -67 18 -74 24 -63\n            L30 -53\n            L40 -78\n            C45 -89 58 -84 54 -73\n            L42 -40\n            C45 -27 37 -16 26 -10\n            C18 -5 13 0 12 10\n            Z\"/>\n\n        <g class=\"finger-line\">\n\n            <path style=\"fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round\" d=\"\n                M-19 -35\n                L-10 -28\n                C-3 -23 4 -31 -1 -38\n                L-5 -50\"/>\n\n            <path style=\"fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round\" d=\"\n                M-1 -38\n                C6 -29 16 -37 11 -46\n                L6 -59\"/>\n\n            <path style=\"fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round\" d=\"\n                M11 -46\n                C18 -37 29 -44 25 -54\n                L23 -62\"/>\n\n            <path style=\"fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round\" d=\"\n                M-8 -18 Q8 -24 18 -16\"\n                opacity=\".65\"/>\n\n        </g>\n\n    </g>\n\n\n    <!-- PEACE SIGN HAND -->\n\n    <g id=\"peace\">\n\n        <path fill=\"currentColor\" d=\"\n            M-12 10\n            L-12 -1\n            Q-14 -10 -23 -18\n            C-30 -23 -34 -34 -29 -39\n            Q-25 -44 -18 -40\n            L-34 -72\n            C-40 -84 -26 -89 -21 -78\n            L-5 -47\n            L-6 -83\n            C-6 -95 8 -95 9 -83\n            L11 -43\n            Q24 -46 29 -34\n            C38 -32 39 -20 32 -14\n            Q19 -7 13 2\n            L12 10\n            Z\"/>\n\n        <g class=\"finger-line\">\n\n            <path style=\"fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round\" d=\"\n                M-18 -40\n                L-4 -28\n                Q3 -22 -3 -17\n                Q-9 -13 -18 -20\"/>\n\n            <path style=\"fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round\" d=\"\n                M-22 -24\n                Q-16 -12 -7 -11\"/>\n\n            <path style=\"fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round\" d=\"\n                M11 -43\n                L-4 -34\n                Q-11 -29 -5 -23\n                Q-1 -20 8 -25\n                L16 -29\n                Q7 -15 16 -8\"/>\n\n        </g>\n\n    </g>\n\n</defs><!-- YELLOW HAND -->\n\n<g color=\"#ffc400\">\n\n    <path id=\"armA\" class=\"arm\" d=\"\n        M147 -80\n        C129 34 20 117 61 194\n        C90 246 188 197 183 147\n        C176 83 101 122 104 215\n        C107 332 160 400 231 374\"/>\n\n    <g id=\"handA\">\n\n        <use href=\"#palm\"/>\n\n        <g class=\"rays\" stroke=\"#ffc400\">\n\n            <path d=\"\n                M-45 -72 L-53 -82\n                M-27 -85 L-29 -98\n                M-9 -91 L-5 -102\"/>\n\n        </g>\n\n    </g>\n\n</g>\n\n\n<!-- PURPLE HAND -->\n\n<g color=\"#7547f5\">\n\n    <path id=\"armB\" class=\"arm\" d=\"\n        M-65 414\n        C58 373 82 489 151 522\n        C202 548 247 515 279 480\"/>\n\n    <g id=\"handB\">\n\n        <use href=\"#palm\"/>\n\n    </g>\n\n</g>\n\n\n<!-- MINT GREEN SHAKA HAND -->\n\n<g color=\"#35d7af\">\n\n    <path id=\"armC\" class=\"arm\" d=\"\n        M1260 433\n        C1191 380 1196 284 1120 277\n        C1058 271 1000 354 1064 369\n        C1142 390 1193 270 1156 199\n        C1121 127 1076 145 1023 166\n        C971 187 943 172 926 131\"/>\n\n    <g id=\"handC\">\n\n        <use href=\"#shaka\"/>\n\n        <g class=\"rays\" stroke=\"#8b64f8\">\n\n            <path d=\"\n                M-31 -73 L-40 -86\n                M-10 -87 L-12 -103\n                M12 -87 L17 -100\"/>\n\n        </g>\n\n    </g>\n\n</g>\n\n\n<!-- ORANGE PEACE HAND -->\n\n<g color=\"#ff643f\">\n\n    <path id=\"armD\" class=\"arm\" d=\"\n        M1260 550\n        C1178 468 1141 463 1092 522\n        C1042 583 998 582 950 526\"/>\n\n    <g id=\"handD\">\n\n        <use href=\"#peace\"/>\n\n        <g class=\"rays\" stroke=\"#ffc400\">\n\n            <path d=\"\n                M29 -81 L36 -94\n                M43 -68 L55 -76\n                M48 -50 L62 -49\"/>\n\n        </g>\n\n    </g>\n\n</g>\n\n</svg>";section.prepend(layer);const svg=layer.querySelector('svg');
/* Mobile: the hand scene keeps its own 1200×620 aspect instead of mirroring the
   desktop's full-bleed stretch. Anchored below the heading/menu bar, the arms
   cross the section at true proportions — no squashed hands behind the ring. */
const narrow=matchMedia('(max-width:700px)');
function fitScene(){
 if(narrow.matches){layer.style.top='36%';layer.style.bottom='auto';layer.style.height='auto';layer.style.aspectRatio='1200/620';layer.style.left='6%';layer.style.right='6%';}
 else{layer.style.top='';layer.style.bottom='';layer.style.height='';layer.style.aspectRatio='';layer.style.left='';layer.style.right='';}
}
narrow.addEventListener('change',fitScene);fitScene();
let frame=0,start=0,lastPaint=0,visible=false,disposed=false;
const settings = {

    loop: true,

    cycleDuration: 9000,

    retractStart: 6900,

    retractDuration: 1700,

    waveIntensity: 5.5,

    waveSpeed: 235

};


// INDIVIDUAL ARM CONFIGURATION

const configurations = [

    {
        id: "A",
        delay: 0,
        duration: 2450,
        scale: 0.82
    },

    {
        id: "B",
        delay: 320,
        duration: 1900,
        scale: 0.82
    },

    {
        id: "C",
        delay: 140,
        duration: 2550,
        scale: 0.86
    },

    {
        id: "D",
        delay: 540,
        duration: 2000,
        scale: 0.82
    }

];


// PREPARE SVG PATHS

const arms = configurations.map((config, index) => {

    const path = svg.getElementById(
        "arm" + config.id
    );

    const hand = svg.getElementById(
        "hand" + config.id
    );

    const length = path.getTotalLength();

    const rays = hand.querySelector(".rays");

    path.style.strokeDasharray =
        `${length} ${length + 1}`;

    path.style.strokeDashoffset = length;

    // Match arm width to wrist width.

    path.setAttribute(
        "stroke-width",
        24 * config.scale
    );

    path.style.strokeWidth =
        24 * config.scale;

    return {

        ...config,

        path,

        hand,

        length,

        rays,

        index

    };

});


// LIMIT VALUE BETWEEN 0 AND 1

function clamp(value) {

    return Math.max(
        0,
        Math.min(1, value)
    );

}


// SMOOTH EASING

function ease(value) {

    return value * value * (3 - 2 * value);

}


// CALCULATE PATH DIRECTION

function getPathAngle(arm, distance) {

    const previous = arm.path.getPointAtLength(
        Math.max(0, distance - 2)
    );

    const next = arm.path.getPointAtLength(
        Math.min(arm.length, distance + 2)
    );

    return Math.atan2(

        next.y - previous.y,

        next.x - previous.x

    ) * 180 / Math.PI + 90;

}


// ========================================
// MAIN ANIMATION RENDERER
// ========================================

function render(elapsed) {

    const time = settings.loop

        ? elapsed % settings.cycleDuration

        : elapsed;


    arms.forEach(arm => {

        // Entrance animation

        const entrance = clamp(

            (time - arm.delay) / arm.duration

        );


        // Retraction animation

        const exit = settings.loop

            ? clamp(

                (
                    time -
                    settings.retractStart -
                    arm.delay * 0.4
                )

                / settings.retractDuration

            )

            : 0;


        // Smooth path progress

        const progress =

            ease(entrance) *

            (1 - ease(exit));


        const distance = progress * arm.length;


        // Hand position on curved path

        const point = arm.path.getPointAtLength(
            distance
        );


        // Rotate hand along the curve

        const angle = getPathAngle(
            arm,
            distance
        );


        // Smooth transition to idle movement

        const settle = clamp(

            (
                time -
                arm.delay -
                arm.duration
            ) / 400

        ) * (1 - ease(exit));


        // Natural wrist shaking

        const wave = Math.sin(

            time / settings.waveSpeed +

            arm.index * 1.4

        ) * settings.waveIntensity * settle;


        // Draw the arm along its path

        arm.path.style.strokeDashoffset =

            arm.length - distance;


        // Hide hand before entrance

        const visible = progress > 0.001 ? 1 : 0;

        arm.path.style.opacity = visible;

        arm.hand.style.opacity = visible;


        // Attach hand to the arm endpoint

        arm.hand.setAttribute(

            "transform",

            `translate(${point.x} ${point.y})
             rotate(${angle + wave})
             scale(${arm.scale})`

        );


        // Animate decorative rays

        if (arm.rays) {

            arm.rays.style.opacity =

                settle *

                (
                    0.76 +

                    0.24 * Math.sin(
                        time / 210 + arm.index
                    )
                );

        }

    });

}



function tick(now){if(disposed||!visible||media.matches)return;if(!start)start=now;if(now-lastPaint>=33){lastPaint=now;render(now-start);}frame=requestAnimationFrame(tick);}
function updateMotion(){cancelAnimationFrame(frame);frame=0;start=0;if(media.matches){render(3500);}else if(visible){render(0);frame=requestAnimationFrame(tick);}else render(0);}
const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;section.classList.toggle('chapters-visible',visible);updateMotion();},{threshold:0});
observer.observe(section);media.addEventListener('change',updateMotion);render(media.matches?3500:0);
return ()=>{disposed=true;cancelAnimationFrame(frame);observer.disconnect();narrow.removeEventListener('change',fitScene);media.removeEventListener('change',updateMotion);layer.remove();section.classList.remove('chapters-visible');};
}
