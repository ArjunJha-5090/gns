"use client";

import { MotionConfig } from "framer-motion";
import { LangProvider } from "@/components/i18n/LangProvider";

/** Honours the visitor's "reduce motion" OS setting for every framer-motion animation. */
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LangProvider>{children}</LangProvider>
    </MotionConfig>
  );
}
