"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import {
  Calculator,
  ChefHat,
  Heart,
  Ticket,
  Hexagon,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageWrapper, PageHeader, containerVariants, itemVariants } from "@/components/page-wrapper";

const calculators = [
  {
    id: "recipe",
    name: "Recipe Calculator",
    description: "Calculate ingredients needed for crafting one-time recipes",
    icon: ChefHat,
    href: "/calculators/recipe",
    color: "from-amber-500/20 to-amber-500/5 border-amber-500/30",
    iconColor: "text-amber-500",
  },
  {
    id: "bond",
    name: "Bond Calculator",
    description: "Plan your hive leveling with treats and bond bonuses",
    icon: Heart,
    href: "/calculators/bond",
    color: "from-rose-500/20 to-rose-500/5 border-rose-500/30",
    iconColor: "text-rose-500",
  },
  {
    id: "ticket",
    name: "Ticket Shop Calculator",
    description: "Convert honey to tickets with accurate pricing",
    icon: Ticket,
    href: "/calculators/ticket",
    color: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/30",
    iconColor: "text-cyan-500",
  },
  {
    id: "hive-slot",
    name: "Hive Slot Calculator",
    description: "Calculate honey cost for expanding hive slots",
    icon: Hexagon,
    href: "/calculators/hive-slot",
    color: "from-purple-500/20 to-purple-500/5 border-purple-500/30",
    iconColor: "text-purple-500",
  },
];

export default function CalculatorsPage() {
  return (
    <PageWrapper className="space-y-6">
      {/* Header */}
      <PageHeader 
        title="Calculators"
        description="Bee Swarm Simulator utility calculators for planning and optimization"
      />

      {/* Calculator Grid */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
        variants={containerVariants}
        initial="initial"
        animate="animate"
      >
        {calculators.map((calc, index) => (
          <motion.div key={calc.id} variants={itemVariants} custom={index}>
            <Link href={calc.href}>
              <div
                className={cn(
                  "group relative rounded-xl border p-6 transition-all duration-300 card-hover",
                  "bg-gradient-to-br",
                  calc.color
                )}
              >
                {/* Icon */}
                <div
                  className={cn(
                    "h-12 w-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110",
                    "bg-background/50 border border-border"
                  )}
                >
                  <calc.icon className={cn("h-6 w-6", calc.iconColor)} />
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {calc.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {calc.description}
                </p>

                {/* Arrow */}
                <div className="flex items-center text-sm font-medium text-primary">
                  Open Calculator
                  <ArrowRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Info Card */}
      <motion.div 
        className="p-6 rounded-xl bg-card border border-border"
        variants={itemVariants}
        initial="initial"
        animate="animate"
      >
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <Calculator className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground mb-1">
              About Calculators
            </h3>
            <p className="text-sm text-muted-foreground">
              These calculators use your account data to provide accurate
              calculations. Select an account from the header to see
              personalized results based on your inventory and progress.
            </p>
          </div>
        </div>
      </motion.div>
    </PageWrapper>
  );
}
