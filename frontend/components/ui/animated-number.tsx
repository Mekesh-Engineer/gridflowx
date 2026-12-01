'use client';

import React, { useEffect, useRef } from 'react';
import { useSpring, useTransform, motion } from 'framer-motion';
import { motionTokens } from '@/lib/motion';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * ============================================================================
 * AnimatedNumber Component
 * ============================================================================
 * Interpolates numeric values smoothly using Framer Motion springs.
 * Avoids visual jitter during 1Hz telemetry updates by using gentle damping.
 */
export function AnimatedNumber({
  value,
  decimals = 1,
  prefix = '',
  suffix = '',
  className = '',
}: AnimatedNumberProps) {
  const isFirstRender = useRef(true);

  // Initialize spring with the initial value
  const spring = useSpring(value, {
    stiffness: motionTokens.spring.numeric.stiffness,
    damping: motionTokens.spring.numeric.damping,
    mass: motionTokens.spring.numeric.mass,
  });

  const display = useTransform(spring, (current) => {
    // Prevent NaN
    const num = isNaN(current) ? 0 : current;
    return `${prefix}${num.toFixed(decimals)}${suffix}`;
  });

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      spring.jump(value);
    } else {
      spring.set(value);
    }
  }, [value, spring]);

  return <motion.span className={`tabular-nums ${className}`}>{display}</motion.span>;
}
