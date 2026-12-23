import React from "react";
import {
  Waves,
  Cpu,
  BookOpen,
  Trophy,
  Drama,
  Sprout,
  HeartPulse,
  Bus,
  ShieldCheck,
  Palette,
  Compass,
  CheckCircle2,
} from "lucide-react";

interface FacilityItem {
  id: string;
  name: string;
  category: string;
  icon?: string | null;
  isHighlighted: boolean;
}

interface FacilityGridProps {
  facilities: FacilityItem[];
}

export function FacilityGrid({ facilities }: FacilityGridProps) {
  // Map icon names to Lucide icon components
  const renderIcon = (iconName?: string | null) => {
    switch (iconName) {
      case "Waves":
        return <Waves className="w-4 h-4 text-forest-700" />;
      case "Cpu":
        return <Cpu className="w-4 h-4 text-forest-700" />;
      case "BookOpen":
        return <BookOpen className="w-4 h-4 text-forest-700" />;
      case "Trophy":
        return <Trophy className="w-4 h-4 text-forest-700" />;
      case "Drama":
        return <Drama className="w-4 h-4 text-forest-700" />;
      case "Sprout":
        return <Sprout className="w-4 h-4 text-forest-700" />;
      case "HeartPulse":
        return <HeartPulse className="w-4 h-4 text-forest-700" />;
      case "Bus":
        return <Bus className="w-4 h-4 text-forest-700" />;
      case "Palette":
        return <Palette className="w-4 h-4 text-forest-700" />;
      case "Compass":
        return <Compass className="w-4 h-4 text-forest-700" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-forest-700" />;
    }
  };

  // Group by category
  const categories: Record<string, FacilityItem[]> = {};
  facilities.forEach((f) => {
    const cat = f.category || "CAMPUS";
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(f);
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {facilities.map((fac) => (
        <div
          key={fac.id}
          className="p-3.5 rounded-xl bg-ivory-50 border border-ivory-300 flex items-center gap-3 shadow-subtle hover:border-forest-700/30 transition-all"
        >
          <div className="w-8 h-8 rounded-lg bg-forest-100 flex items-center justify-center flex-shrink-0">
            {renderIcon(fac.icon)}
          </div>
          <div className="flex-1">
            <h4 className="text-xs font-semibold text-charcoal-900">{fac.name}</h4>
            <span className="text-[10px] uppercase tracking-wider text-charcoal-500 font-medium">
              {fac.category}
            </span>
          </div>
          {fac.isHighlighted && (
            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brass-400 text-charcoal-950">
              Signature
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
