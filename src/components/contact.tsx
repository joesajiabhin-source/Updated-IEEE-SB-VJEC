"use client";
import { useEffect, useRef } from "react";
import { whenNear } from "@/lib/when-near";

export function Contact() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const stop = whenNear(el, () => {
      const path = "/contact/contact.js?v=16";
      import(/* webpackIgnore: true */ path).then(({ mountContact }) => {
        if (!cancelled) cleanup = mountContact(el);
      });
    });
    return () => { cancelled = true; stop(); cleanup?.(); };
  }, []);
  return <div id="contact" ref={host} />;
}
