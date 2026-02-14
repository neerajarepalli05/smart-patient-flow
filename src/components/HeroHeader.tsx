import { motion } from "framer-motion";
import { Shield, Zap, Brain } from "lucide-react";

const HeroHeader = () => {
  return (
    <header className="gradient-hero relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,hsl(185,55%,35%,0.15),transparent_60%)]" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20">
              <Shield className="h-5 w-5 text-accent" />
            </div>
            <span className="text-sm font-medium tracking-wider text-accent uppercase">
              AI-Powered Triage
            </span>
          </div>
          <h1 className="mb-3 font-display text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl lg:text-5xl">
            Smart Patient
            <span className="block text-accent">Triage System</span>
          </h1>
          <p className="max-w-lg text-base text-primary-foreground/70 sm:text-lg">
            AI-driven risk classification, department routing, and explainable
            insights for efficient patient prioritization.
          </p>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-6 flex flex-wrap gap-3"
        >
          {[
            { icon: Brain, label: "AI Risk Classification" },
            { icon: Zap, label: "Instant Analysis" },
            { icon: Shield, label: "Explainable Insights" },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 rounded-full border border-primary-foreground/10 bg-primary-foreground/5 px-4 py-2 text-sm text-primary-foreground/80 backdrop-blur-sm"
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </div>
          ))}
        </motion.div>
      </div>
    </header>
  );
};

export default HeroHeader;
