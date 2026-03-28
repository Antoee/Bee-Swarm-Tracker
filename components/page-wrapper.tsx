"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

// Consistent animation variants for all pages
const pageVariants = {
  initial: { 
    opacity: 0, 
    y: 20,
  },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    }
  },
  exit: { 
    opacity: 0, 
    y: -10,
    transition: {
      duration: 0.2,
    }
  }
};

// Staggered children animation
const containerVariants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    }
  }
};

const itemVariants = {
  initial: { 
    opacity: 0, 
    y: 20,
    scale: 0.98,
  },
  animate: { 
    opacity: 1, 
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94],
    }
  }
};

// Header animation variant
const headerVariants = {
  initial: { 
    opacity: 0, 
    x: -20,
  },
  animate: { 
    opacity: 1, 
    x: 0,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94],
    }
  }
};

interface PageWrapperProps {
  children: ReactNode;
  className?: string;
}

// Main page wrapper with fade-in animation
export function PageWrapper({ children, className }: PageWrapperProps) {
  return (
    <motion.div
      className={className}
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
    >
      {children}
    </motion.div>
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

// Animated page header
export function PageHeader({ title, description, children, className }: PageHeaderProps) {
  return (
    <motion.div 
      className={`space-y-1 ${className || ""}`}
      variants={headerVariants}
      initial="initial"
      animate="animate"
    >
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground">{title}</h1>
          {description && (
            <p className="text-sm md:text-base text-muted-foreground mt-1">{description}</p>
          )}
        </div>
        {children && <div className="flex items-center gap-2">{children}</div>}
      </div>
    </motion.div>
  );
}

interface PageContentProps {
  children: ReactNode;
  className?: string;
}

// Content area with staggered children
export function PageContent({ children, className }: PageContentProps) {
  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="initial"
      animate="animate"
    >
      {children}
    </motion.div>
  );
}

interface AnimatedItemProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

// Individual animated item for lists/grids
export function AnimatedItem({ children, className, delay }: AnimatedItemProps) {
  return (
    <motion.div
      className={className}
      variants={itemVariants}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedGridProps {
  children: ReactNode;
  className?: string;
}

// Grid container with staggered items
export function AnimatedGrid({ children, className }: AnimatedGridProps) {
  return (
    <motion.div
      className={className}
      variants={containerVariants}
      initial="initial"
      animate="animate"
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  index?: number;
}

// Card with hover and entrance animation
export function AnimatedCard({ children, className, index = 0 }: AnimatedCardProps) {
  return (
    <motion.div
      className={`${className || ""} modern-card`}
      variants={itemVariants}
      whileHover={{ 
        y: -4, 
        transition: { duration: 0.2 } 
      }}
      custom={index}
    >
      {children}
    </motion.div>
  );
}

// Export variants for custom use
export { pageVariants, containerVariants, itemVariants, headerVariants };
