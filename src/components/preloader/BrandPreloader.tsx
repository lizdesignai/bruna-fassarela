"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { BrandLogoSvg } from "@/components/brand/BrandLogoSvg";

const STORAGE_KEY = "bf_preloader_seen";

export function BrandPreloader() {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params = new URLSearchParams(window.location.search);
    const forceReplay = params.get("replay") === "1";

    const overlay = overlayRef.current;
    const logoWrap = logoWrapRef.current;

    const skipPreloader = () => {
      if (overlay) overlay.style.display = "none";
      requestAnimationFrame(() => setDone(true));
    };

    if (prefersReduced) {
      skipPreloader();
      return;
    }

    try {
      if (!forceReplay && sessionStorage.getItem(STORAGE_KEY) === "1") {
        skipPreloader();
        return;
      }
    } catch {
      // Ignore storage restrictions in private webviews
    }

    if (!overlay || !logoWrap) {
      skipPreloader();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const ctx = gsap.context(() => {
      const symbolPath = logoWrap.querySelector<SVGPathElement>('[data-preloader="symbol"]');
      const draGroup = logoWrap.querySelector<SVGGElement>('[data-preloader="dra"]');
      const brunaGroup = logoWrap.querySelector<SVGGElement>('[data-preloader="bruna"]');
      const fassarelaGroup = logoWrap.querySelector<SVGGElement>('[data-preloader="fassarela"]');
      const subtitleGroup = logoWrap.querySelector<SVGGElement>('[data-preloader="subtitle"]');

      gsap.set([draGroup, brunaGroup, fassarelaGroup, subtitleGroup], {
        autoAlpha: 0,
        y: 8,
      });

      if (symbolPath) {
        const length = symbolPath.getTotalLength();
        gsap.set(symbolPath, {
          stroke: "#e8d8c8",
          strokeWidth: 1.4,
          strokeDasharray: length,
          strokeDashoffset: length,
          fillOpacity: 0,
          transformOrigin: "center center",
          scale: 0.94,
        });
      }

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          try {
            sessionStorage.setItem(STORAGE_KEY, "1");
          } catch {
            // Ignore
          }
          document.body.style.overflow = previousOverflow;
          setDone(true);
        },
      });

      if (symbolPath) {
        tl.to(symbolPath, {
          strokeDashoffset: 0,
          scale: 1,
          duration: 0.85,
          ease: "power2.inOut",
        }).to(
          symbolPath,
          {
            fillOpacity: 1,
            strokeWidth: 0,
            duration: 0.45,
            ease: "power2.out",
          },
          "-=0.25"
        );
      }

      tl.to(
        [draGroup, brunaGroup],
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.08,
        },
        "-=0.3"
      )
        .to(
          fassarelaGroup,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.45,
          },
          "-=0.25"
        )
        .to(
          subtitleGroup,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.42,
          },
          "-=0.25"
        )
        .to(
          lineRef.current,
          {
            scaleX: 1,
            opacity: 0.45,
            duration: 0.45,
          },
          "-=0.3"
        )
        .to(
          logoWrap,
          {
            y: -14,
            opacity: 0,
            duration: 0.35,
            ease: "power2.in",
          },
          "+=0.2"
        )
        .to(
          overlay,
          {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.62,
            ease: "power4.inOut",
          },
          "-=0.14"
        );
    }, overlayRef);

    return () => {
      document.body.style.overflow = previousOverflow;
      ctx.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-espresso-deep px-8"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 45%, rgba(137,96,77,0.18) 0%, transparent 72%)",
        }}
      />
      <div ref={logoWrapRef} className="relative w-full max-w-[360px] sm:max-w-[420px]">
        <BrandLogoSvg className="w-full h-auto" color="#e8d8c8" />
        <div
          ref={lineRef}
          className="mx-auto mt-6 h-px w-28 origin-center scale-x-0 bg-sand/50 opacity-0"
        />
      </div>
    </div>
  );
}
