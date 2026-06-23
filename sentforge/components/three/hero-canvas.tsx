"use client";

import * as React from "react";
import { Canvas } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "next-themes";
import { ForgeCore } from "./forge-core";

/**
 * WebGL hero. Client-only (dynamic ssr:false). Theme-aware molten "forge core".
 */
export default function HeroCanvas() {
  const reduce = useReducedMotion() ?? false;
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== "light";

  // The hero container is absolutely positioned with an svh-based height, which
  // can measure as 0 at first paint and leave R3F's canvas stuck at its default
  // 300×150. Kick a couple of resize events after mount so R3F re-measures and
  // sizes the drawing buffer to fill the hero.
  React.useEffect(() => {
    const fire = () => window.dispatchEvent(new Event("resize"));
    const r1 = requestAnimationFrame(() => {
      fire();
      requestAnimationFrame(fire);
    });
    const t = setTimeout(fire, 250);
    return () => {
      cancelAnimationFrame(r1);
      clearTimeout(t);
    };
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={reduce ? "demand" : "always"}
      resize={{ debounce: 0, scroll: false }}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    >
      <ForgeCore reducedMotion={reduce} dark={dark} />
    </Canvas>
  );
}
