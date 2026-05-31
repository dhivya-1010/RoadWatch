import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, AlertTriangle, CheckCircle, Info, X } from "lucide-react";
import { NotificationBroadcast } from "../types";

interface NotificationToastProps {
  notifications: NotificationBroadcast[];
  onDismiss: (id: string) => void;
  isDarkMode: boolean;
}

export default function NotificationToast({ notifications, onDismiss, isDarkMode }: NotificationToastProps) {
  const iconMap = {
    success: <CheckCircle className="w-4 h-4 text-emerald-400" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400" />,
    error: <AlertTriangle className="w-4 h-4 text-rose-400" />,
    info: <Info className="w-4 h-4 text-blue-400" />,
  };

  const bgMap = {
    success: "border-emerald-500/20 bg-slate-900/90 hover:border-emerald-500/30",
    warning: "border-amber-500/20 bg-slate-900/90 hover:border-amber-500/30",
    error: "border-rose-500/20 bg-slate-900/90 hover:border-rose-500/30",
    info: "border-blue-500/20 bg-slate-900/90 hover:border-blue-500/30",
  };

  return (
    <div className="fixed top-4 right-4 z-[9999] w-full max-w-[340px] space-y-2 pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            layout
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.95, transition: { duration: 0.2 } }}
            className={`p-3.5 rounded-xl border flex items-start gap-3 shadow-2xl backdrop-blur-md pointer-events-auto ${bgMap[n.type]}`}
          >
            <div className="mt-0.5 pointer-events-none">
              {iconMap[n.type] || <Info className="w-4 h-4 text-blue-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-extrabold text-white leading-none mb-1">
                {n.title}
              </h4>
              <p className="text-[11px] leading-relaxed text-slate-300 font-medium">
                {n.message}
              </p>
              <span className="text-[9px] font-mono text-slate-500 block mt-1.5 font-bold">
                {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <button
              onClick={() => onDismiss(n.id)}
              className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer self-start"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
