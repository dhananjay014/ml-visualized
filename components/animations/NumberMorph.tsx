"use client";

import { useEffect, useState, useRef } from "react";
import { useMotionValue, useSpring, useTransform, motion } from "framer-motion";

interface NumberMorphProps {
  value: number;
  decimals?: number;
  className?: string;
}

export default function NumberMorph({
  value,
  decimals = 2,
  className,
}: NumberMorphProps) {
  const motionVal = useMotionValue(value);
  const springVal = useSpring(motionVal, { stiffness: 200, damping: 30 });
  const display = useTransform(springVal, (v) => v.toFixed(decimals));
  const [displayText, setDisplayText] = useState(value.toFixed(decimals));

  useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  useEffect(() => {
    const unsub = display.on("change", (v) => setDisplayText(v));
    return unsub;
  }, [display]);

  return (
    <span className={`font-mono ${className || ""}`}>{displayText}</span>
  );
}
