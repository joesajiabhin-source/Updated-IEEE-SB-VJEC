"use client";
import { useEffect, useRef } from "react";

export function Contact() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    const path = "/contact/contact.js?v=8";
    import(/* webpackIgnore: true */ path).then(({ mountContact }) => {
      if (!cancelled && host.current) cleanup = mountContact(host.current);
    });
    return () => { cancelled = true; cleanup?.(); };
  }, []);
  return <div ref={host} />;
}
