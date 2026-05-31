import { useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, Clock, CheckCircle2, TrendingUp, IndianRupee, Award, Building2, MapPin } from "lucide-react";
import { AnalyticsData } from "../types";

interface DashboardStatsProps {
  analytics: AnalyticsData;
  isDarkMode: boolean;
}

export default function DashboardStats({ analytics, isDarkMode }: DashboardStatsProps) {
  const { summary, districts, hotspots, categories } = analytics;
  const [activeTab, setActiveTab] = useState<"districts" | "categories">("districts");

  const statCards = [
    {
      id: "stat-total",
      title: "Total Reports",
      value: summary.total,
      sub: "Civic submissions",
      icon: AlertTriangle,
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      id: "stat-resolved",
      title: "Resolved Issues",
      value: summary.resolved,
      sub: `${summary.resolutionRate}% resolution rate`,
      icon: CheckCircle2,
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      id: "stat-pending",
      title: "In Progress / Pending",
      value: summary.pending + summary.repairProgress,
      sub: `${summary.repairProgress} actively repaired`,
      icon: Clock,
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    },
    {
      id: "stat-budget",
      title: "Infrastructure Spending",
      value: `₹${(summary.totalSpent / 10000000).toFixed(2)} Cr`,
      sub: `of ₹${(summary.totalBudget / 10000000).toFixed(2)} Cr allocated`,
      icon: IndianRupee,
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Key Metric cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className={`p-5 rounded-2xl glass-panel relative overflow-hidden glass-card-hover ${
              isDarkMode ? "bg-slate-900/60" : "bg-white/80 shadow-md border-slate-200"
            }`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full pointer-events-none" />
            
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  {card.title}
                </p>
                <h3 className={`text-3xl font-extrabold mt-1 tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  {card.value}
                </h3>
                <p className={`text-xs mt-1.5 flex items-center gap-1 ${card.id === 'stat-resolved' ? 'text-emerald-500 font-medium' : isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  {card.id === 'stat-resolved' && <TrendingUp className="w-3.5 h-3.5" />}
                  {card.sub}
                </p>
              </div>
              <div className={`p-3 rounded-xl border ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Charts & Visualizations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Interactive Charts (Responsive & Custom Crafted) */}
        <div className={`lg:col-span-2 p-6 rounded-2xl glass-panel ${
          isDarkMode ? "bg-slate-900/40" : "bg-white/90 shadow-md border-slate-200"
        }`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h3 className={`text-lg font-bold tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Infrastructure Integrity Matrix
              </h3>
              <p className={`text-xs ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                District analysis showing reporting density vs resolution outcomes
              </p>
            </div>
            
            <div className={`flex p-1 rounded-lg mt-3 sm:mt-0 ${isDarkMode ? "bg-slate-950 border border-slate-800" : "bg-slate-100 border border-slate-200"}`}>
              <button
                id="tab-dist"
                onClick={() => setActiveTab("districts")}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === "districts"
                    ? "bg-blue-600 text-white"
                    : isDarkMode
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Districts
              </button>
              <button
                id="tab-cat"
                onClick={() => setActiveTab("categories")}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === "categories"
                    ? "bg-blue-600 text-white"
                    : isDarkMode
                    ? "text-slate-400 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Categories
              </button>
            </div>
          </div>

          {activeTab === "districts" ? (
            <div className="space-y-4">
              {districts.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-slate-500 text-sm">
                  No district reports recorded.
                </div>
              ) : (
                <div className="space-y-4">
                  {districts.map((d, index) => {
                    const percentResolved = d.total > 0 ? Math.round((d.resolved / d.total) * 100) : 0;
                    return (
                      <div key={d.name} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className={`font-semibold flex items-center gap-1.5 ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            {d.name} District
                          </span>
                          <span className={`text-slate-400 font-mono`}>
                            {d.resolved} of {d.total} Resolved • <span className="text-emerald-500 font-bold">{percentResolved}%</span>
                          </span>
                        </div>
                        <div className="relative h-7 rounded-lg overflow-hidden flex items-center px-3 bg-slate-950/40 border border-slate-800/50">
                          {/* Total Reports Progress Fill */}
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (d.total / Math.max(...districts.map(x=>x.total))) * 100)}%` }}
                            transition={{ duration: 0.8, delay: index * 0.1 }}
                            className="absolute left-0 top-0 bottom-0 bg-blue-500/10 rounded-r-md pointer-events-none"
                          />
                          {/* Resolved Sub-Progress Strip */}
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentResolved}%` }}
                            transition={{ duration: 0.8, delay: index * 0.1 + 0.2 }}
                            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-emerald-500/5 to-emerald-500/25 border-r border-emerald-500/40 pointer-events-none"
                          />
                          
                          {/* Label values layered above bars */}
                          <div className="z-10 flex justify-between w-full text-[10px] font-mono tracking-wider font-semibold text-slate-300">
                            <span className="opacity-70">CIVIC ENGAGEMENT LEVEL</span>
                            <span className={percentResolved > 60 ? "text-emerald-400" : "text-amber-400"}>
                              {percentResolved > 80 ? "EXCELLENT PERFORMANCE" : percentResolved > 50 ? "ONGOING RECOVERY" : "DISPATCH PENDING"}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 h-64 overflow-y-auto pr-1">
              {categories.map((c, idx) => {
                const maxVal = Math.max(...categories.map(cat => cat.count));
                const lengthPercent = maxVal > 0 ? (c.count / maxVal) * 100 : 0;
                
                const categoryColorMap: { [key: string]: string } = {
                  "Pothole": "bg-red-600",
                  "Crack": "bg-amber-500",
                  "Waterlogging": "bg-blue-600",
                  "Broken streetlight": "bg-yellow-500",
                  "Construction damage": "bg-orange-500"
                };

                const flatColorClass = categoryColorMap[c.name] || "bg-blue-600";
                
                return (
                  <motion.div
                    key={c.name}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                      isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className={`font-bold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>{c.name}</span>
                      <span className="font-mono px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-300 shadow-sm">{c.count} Reports</span>
                    </div>
                    <div className="mt-4">
                      <div className={`h-1.5 rounded-full bg-slate-900 overflow-hidden`}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${lengthPercent}%` }}
                          transition={{ duration: 0.6 }}
                          className={`h-full ${flatColorClass}`}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Hotspots Panel */}
        <div className={`p-6 rounded-2xl glass-panel relative overflow-hidden flex flex-col justify-between ${
          isDarkMode ? "bg-slate-900/40" : "bg-white/90 shadow-md border-slate-200"
        }`}>
          <div>
            <h3 className={`text-lg font-bold tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              Hotspot Road Failures
            </h3>
            <p className={`text-xs text-slate-400 mb-4`}>
              Critical arteries requiring structural intervention
            </p>

            <div className="space-y-3">
              {hotspots.map((h, idx) => (
                <div key={h.name} className="flex items-center justify-between text-xs py-2 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 flex items-center justify-center font-mono font-bold bg-blue-600/10 text-blue-400 border border-blue-600/20 rounded">
                      {idx + 1}
                    </span>
                    <span className={`font-semibold ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                      {h.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-rose-500 font-mono font-extrabold bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded text-[10px]">
                    <MapPin className="w-3 h-3" />
                    {h.count} ISSUES
                  </div>
                </div>
              ))}

              {hotspots.length === 0 && (
                <div className="h-44 flex items-center justify-center text-slate-500 text-xs">
                  Zero critical hotspot clusters detected.
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <p className={`text-[10px] font-bold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>MUNICIPAL RECOMMENDATION</p>
                <p className={`text-xs font-semibold leading-normal ${isDarkMode ? "text-slate-100" : "text-slate-800"}`}>
                  Prioritize asphalt crew dispatching schedule to <span className="text-rose-400 font-bold">{hotspots[0]?.name || "Fifth Avenue"}</span> based on critical visual telemetry counts.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
