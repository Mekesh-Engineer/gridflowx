/**
 * ============================================================================
 * GridFlowX Motion Design System Tokens & Spring Physics
 * ============================================================================
 * Centralized motion tokens, easing curves, spring physics, and Framer Motion
 * transition presets engineered for 60fps high-perceived-quality interactions.
 */

export const motionTokens = {
  duration: {
    instant: 0.08,  // 80ms  - Micro toggles, icon flips
    micro: 0.12,    // 120ms - Hover states, focus rings
    fast: 0.18,     // 180ms - Buttons, tooltips, dropdown items
    standard: 0.24, // 240ms - Cards, modals, drawers, tab switches
    smooth: 0.32,   // 320ms - Accordions, sidebar expand/collapse
    emphasis: 0.42, // 420ms - Page transitions, high-impact alerts
    complex: 0.50,  // 500ms - Full layout choreography
  },

  easing: {
    // Standard decelerating curve (fast start, controlled landing)
    standard: [0.2, 0, 0, 1] as const,
    // Snappy entrance (Apple/Linear feel)
    emphasized: [0.16, 1, 0.3, 1] as const,
    // Accelerated exit
    exit: [0.4, 0, 1, 1] as const,
    // Smooth natural bezier
    natural: [0.25, 0.1, 0.25, 1] as const,
  },

  spring: {
    // Gentle spring for modals, cards, drawers
    gentle: {
      type: "spring" as const,
      stiffness: 240,
      damping: 26,
      mass: 0.9,
    },
    // Snappy spring for active navigation indicators, tabs, toggles
    snappy: {
      type: "spring" as const,
      stiffness: 480,
      damping: 34,
      mass: 0.6,
    },
    // Bouncy spring for micro-confirmations (checkboxes, checkmarks)
    bouncy: {
      type: "spring" as const,
      stiffness: 380,
      damping: 20,
      mass: 0.7,
    },
    // Stiff numeric count-up spring
    numeric: {
      stiffness: 140,
      damping: 18,
      mass: 0.8,
    },
  },
};

// ============================================================================
// Framer Motion Reusable Variants
// ============================================================================

export const springPresets = motionTokens.spring;

export const fadeInVariants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing.standard,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.exit,
    },
  },
};

export const pageTransitionVariants = {
  initial: {
    opacity: 0,
    y: 8,
    filter: "blur(4px)",
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing.emphasized,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: "blur(2px)",
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.exit,
    },
  },
};

export const staggerContainerVariants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

export const containerVariants = staggerContainerVariants;

export const staggerItemVariants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing.emphasized,
    },
  },
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing.emphasized,
    },
  },
};

export const modalVariants = {
  initial: {
    opacity: 0,
    scale: 0.96,
    y: 8,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: motionTokens.spring.gentle,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 6,
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.exit,
    },
  },
  hidden: {
    opacity: 0,
    scale: 0.96,
    y: 8,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: motionTokens.spring.gentle,
  },
};

export const drawerVariants = {
  initial: {
    x: "100%",
    opacity: 0.6,
  },
  animate: {
    x: 0,
    opacity: 1,
    transition: motionTokens.spring.gentle,
  },
  exit: {
    x: "100%",
    opacity: 0,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing.exit,
    },
  },
  hidden: {
    x: "100%",
    opacity: 0.6,
  },
  visible: {
    x: 0,
    opacity: 1,
    transition: motionTokens.spring.gentle,
  },
};

export const dropdownVariants = {
  initial: {
    opacity: 0,
    scale: 0.95,
    y: -4,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.emphasized,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: -2,
    transition: {
      duration: motionTokens.duration.micro,
      ease: motionTokens.easing.exit,
    },
  },
  hidden: {
    opacity: 0,
    scale: 0.95,
    y: -4,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.emphasized,
    },
  },
};

export const buttonTapVariants = {
  tap: {
    scale: 0.98,
    transition: { duration: motionTokens.duration.instant },
  },
};

export const cardHoverVariants = {
  rest: {
    y: 0,
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.standard,
    },
  },
  hover: {
    y: -2,
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.emphasized,
    },
  },
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: motionTokens.duration.standard, ease: motionTokens.easing.standard } },
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: motionTokens.duration.standard, ease: motionTokens.easing.standard } },
};

export const cardVariants = cardHoverVariants;

export const messageVariants = {
  initial: {
    opacity: 0,
    y: 10,
    scale: 0.98,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing.emphasized,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.exit,
    },
  },
  hidden: {
    opacity: 0,
    y: 10,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.easing.emphasized,
    },
  },
};

// ============================================================================
// Compatibility & Legacy Bundles for Hooks
// ============================================================================

export const motionVariants = {
  fadeIn: fadeInVariants,
  pageTransition: pageTransitionVariants,
  staggerContainer: staggerContainerVariants,
  staggerItem: staggerItemVariants,
  modal: modalVariants,
  drawer: drawerVariants,
  dropdown: dropdownVariants,
  cardHover: cardHoverVariants,
  message: messageVariants,
};

export const motionTransitions = {
  instant: { duration: motionTokens.duration.instant },
  micro: { duration: motionTokens.duration.micro },
  fast: { duration: motionTokens.duration.fast, ease: motionTokens.easing.standard },
  standard: { duration: motionTokens.duration.standard, ease: motionTokens.easing.standard },
  smooth: { duration: motionTokens.duration.smooth, ease: motionTokens.easing.emphasized },
  spring: motionTokens.spring.gentle,
  snappy: motionTokens.spring.snappy,
  bouncy: motionTokens.spring.bouncy,
  gentleSpring: motionTokens.spring.gentle,
  snappySpring: motionTokens.spring.snappy,
  bouncySpring: motionTokens.spring.bouncy,
  floatLoop: {
    duration: 3.5,
    repeat: Infinity,
    repeatType: "reverse" as const,
    ease: "easeInOut" as const,
  },
  floatLoopSlow: {
    duration: 5.5,
    repeat: Infinity,
    repeatType: "reverse" as const,
    ease: "easeInOut" as const,
  },
  breathe: {
    duration: 3,
    repeat: Infinity,
    repeatType: "reverse" as const,
    ease: "easeInOut" as const,
  },
};

export function calc3DTilt(
  e: React.MouseEvent<HTMLElement>,
  elementOrMaxTilt?: HTMLElement | null | number,
  maxTiltValue = 8
) {
  let target: HTMLElement | null = null;
  let maxTilt = maxTiltValue;

  if (elementOrMaxTilt && typeof elementOrMaxTilt === 'object') {
    target = elementOrMaxTilt;
  } else if (typeof elementOrMaxTilt === 'number') {
    maxTilt = elementOrMaxTilt;
  }

  const el = target || (e.currentTarget as HTMLElement);
  if (!el || typeof el.getBoundingClientRect !== 'function') {
    return { rotateX: 0, rotateY: 0, tiltX: 0, tiltY: 0 };
  }

  const rect = el.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  const rotateX = ((y - centerY) / (centerY || 1)) * -maxTilt;
  const rotateY = ((x - centerX) / (centerX || 1)) * maxTilt;

  return { rotateX, rotateY, tiltX: rotateX, tiltY: rotateY };
}
