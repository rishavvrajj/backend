import React from "react";
import { AlertCircle, CheckCircle2, Info, Lock, ShieldAlert, Zap } from "lucide-react";

interface CalloutProps {
  type?: "note" | "warning" | "security" | "performance" | "tip";
  title?: string;
  children: React.ReactNode;
}

export function Callout({ type = "note", title, children }: CalloutProps) {
  const configs = {
    note: {
      icon: Info,
      borderColor: "border-blue-500/40",
      bgColor: "bg-blue-500/5",
      textColor: "text-blue-600 dark:text-blue-400",
      defaultTitle: "Note",
    },
    warning: {
      icon: AlertCircle,
      borderColor: "border-amber-500/40",
      bgColor: "bg-amber-500/5",
      textColor: "text-amber-600 dark:text-amber-400",
      defaultTitle: "Warning",
    },
    security: {
      icon: ShieldAlert,
      borderColor: "border-rose-500/40",
      bgColor: "bg-rose-500/5",
      textColor: "text-rose-600 dark:text-rose-400",
      defaultTitle: "Security Consideration",
    },
    performance: {
      icon: Zap,
      borderColor: "border-teal-500/40",
      bgColor: "bg-teal-500/5",
      textColor: "text-teal-600 dark:text-teal-400",
      defaultTitle: "Performance Trade-off",
    },
    tip: {
      icon: CheckCircle2,
      borderColor: "border-emerald-500/40",
      bgColor: "bg-emerald-500/5",
      textColor: "text-emerald-600 dark:text-emerald-400",
      defaultTitle: "Production Tip",
    },
  };

  const config = configs[type];
  const Icon = config.icon;
  const heading = title || config.defaultTitle;

  return (
    <div className={`my-6 rounded-xl border ${config.borderColor} ${config.bgColor} p-5 shadow-xs transition-all`}>
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 flex-shrink-0 ${config.textColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 space-y-1.5">
          <h4 className={`font-semibold text-sm uppercase tracking-wider ${config.textColor}`}>
            {heading}
          </h4>
          <div className="text-foreground/90 text-sm leading-relaxed prose-sm">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
