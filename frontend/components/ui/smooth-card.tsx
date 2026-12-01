'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cardHoverVariants } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface SmoothCardProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  className?: string;
  enableHover?: boolean;
}

export function SmoothCard({
  children,
  className,
  enableHover = true,
  ...props
}: SmoothCardProps) {
  return (
    <motion.div
      variants={enableHover ? cardHoverVariants : undefined}
      initial="rest"
      whileHover={enableHover ? "hover" : undefined}
      className={cn(
        'rounded-xl border border-border/40 bg-card/60 backdrop-blur-sm p-4 text-card-foreground shadow-xs transition-colors duration-200 hover:border-border/80 gpu-accelerated',
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
