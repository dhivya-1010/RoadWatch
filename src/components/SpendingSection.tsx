import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { IndianRupee, UserCheck, Calendar, CheckCircle2, Award, ClipboardList, Plus, ShieldCheck, X } from "lucide-react";
import { RoadSpending } from "../types";

interface SpendingSectionProps {
  spending: RoadSpending[];
  isAdmin: boolean;
  onAddProject: (projectData: {
    roadName: string;
    allocatedBudget: number;
    spentAmount: number;
    contractor: string;
    deadline: string;
    completionPercent: number;
  }) => void;
  isDarkMode: boolean;
}

export default function SpendingSection({ spending, isAdmin, onAddProject, isDarkMode }: SpendingSectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);

  // Form Fields
  const [roadName, setRoadName] = useState("");
  const [allocatedBudget, setAllocatedBudget] = useState("");
  const [spentAmount, setSpentAmount] = useState("");
  const [contractor, setContractor] = useState("");
  const [deadline, setDeadline] = useState("");
  const [completionPercent, setCompletionPercent] = useState("0");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roadName || !allocatedBudget || !contractor || !deadline) {
      alert("Please fill in all required fields.");
      return;
    }
    onAddProject({
      roadName,
      allocatedBudget: parseFloat(allocatedBudget),
      spentAmount: parseFloat(spentAmount || "0"),
      contractor,
      deadline,
      completionPercent: parseInt(completionPercent, 10),
    });
    // Reset Form
    setRoadName("");
    setAllocatedBudget("");
    setSpentAmount("");
    setContractor("");
    setDeadline("");
    setCompletionPercent("0");
    setShowAddForm(false);
  };

  // Aggregates
  const totalBudget = spending.reduce((sum, s) => sum + s.allocatedBudget, 0);
  const totalSpent = spending.reduce((sum, s) => sum + s.spentAmount, 0);
  const avgCompletion = spending.length > 0
    ? Math.round(spending.reduce((sum, s) => sum + s.completionPercent, 0) / spending.length)
    : 0;

  return (
    <div className="space-y-6">
      
      {/* Visual Fiscal Metrics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className={`p-4 rounded-xl border flex items-center gap-3 glass-panel ${
          isDarkMode ? "bg-slate-900/40" : "bg-white shadow-sm border-slate-200"
        }`}>
          <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <IndianRupee className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Allocated Budget</p>
            <p className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              ₹{(totalBudget / 10000000).toFixed(2)} Cr
            </p>
          </div>
        </div>

        <div className={`p-4 rounded-xl border flex items-center gap-3 glass-panel ${
          isDarkMode ? "bg-slate-900/40" : "bg-white shadow-sm border-slate-200"
        }`}>
          <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <IndianRupee className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Actual Spend Amount</p>
            <p className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              ₹{(totalSpent / 10000000).toFixed(2)} Cr
            </p>
          </div>
        </div>

        <div className={`p-4 rounded-xl border flex items-center gap-3 glass-panel ${
          isDarkMode ? "bg-slate-900/40" : "bg-white shadow-sm border-slate-200"
        }`}>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-4.5 h-4.5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Average Completion</p>
            <p className={`text-lg font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              {avgCompletion}%
            </p>
          </div>
        </div>

      </div>

      {/* Header action panel */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className={`text-lg font-extrabold tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
            Civic Spending & Contractor Ledger
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Realtime tracking of taxpayer infrastructure spending, contractor allocations, and deadlines
          </p>
        </div>

        {isAdmin && !showAddForm && (
          <button
            id="spending-add-project-btn"
            onClick={() => setShowAddForm(true)}
            className="py-1.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Budget Record
          </button>
        )}
      </div>

      {/* Add Project Form (Admin Exclusive) */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`p-5 rounded-xl border space-y-4 ${
              isDarkMode ? "bg-slate-900 border-blue-500/20 shadow-lg shadow-black/40" : "bg-white border-slate-200 shadow-md"
            }`}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-400 uppercase tracking-wider">
                <ShieldCheck className="w-4.5 h-4.5" />
                Authorized Budget Allocation
              </div>
              <button
                onClick={() => setShowAddForm(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Road Project name</label>
                <input
                  id="spend-form-name"
                  type="text"
                  placeholder="e.g. Broadway Resurfacing Phase II"
                  value={roadName}
                  onChange={(e) => setRoadName(e.target.value)}
                  className={`w-full p-2 rounded-lg text-xs outline-none border ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-950"
                  }`}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Allocated Budget (₹ INR)</label>
                <input
                  id="spend-form-budget"
                  type="number"
                  placeholder="e.g. 5200000"
                  value={allocatedBudget}
                  onChange={(e) => setAllocatedBudget(e.target.value)}
                  className={`w-full p-2 rounded-lg text-xs outline-none border ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-950"
                  }`}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Actual Spent Amount (₹ INR)</label>
                <input
                  id="spend-form-spent"
                  type="number"
                  placeholder="e.g. 1800000"
                  value={spentAmount}
                  onChange={(e) => setSpentAmount(e.target.value)}
                  className={`w-full p-2 rounded-lg text-xs outline-none border ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-950"
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Assigned Contractor</label>
                <input
                  id="spend-form-contractor"
                  type="text"
                  placeholder="e.g. Apex Engineering Solutions"
                  value={contractor}
                  onChange={(e) => setContractor(e.target.value)}
                  className={`w-full p-2 rounded-lg text-xs outline-none border ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-950"
                  }`}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Target Deadline</label>
                <input
                  id="spend-form-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className={`w-full p-2 rounded-lg text-xs outline-none border ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-950 font-sans"
                  }`}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Completion Rate ({completionPercent}%)</label>
                <input
                  id="spend-form-percent"
                  type="range"
                  min="0"
                  max="100"
                  value={completionPercent}
                  onChange={(e) => setCompletionPercent(e.target.value)}
                  className="w-full h-8 accent-blue-600 bg-transparent cursor-pointer"
                />
              </div>

              <div className="sm:col-span-3 flex justify-end gap-2 pt-2 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3 py-1.5 rounded-md text-xs font-semibold border border-slate-800 hover:bg-slate-800"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-md text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 cursor-pointer shadow-md"
                >
                  Commit Capital Allocation
                </button>
              </div>

            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Ledger Table */}
      <div className={`rounded-xl border overflow-hidden ${
        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
      }`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className={`border-b font-extrabold uppercase tracking-wider text-[10px] ${
                isDarkMode ? "bg-slate-950/60 border-slate-800 text-slate-400" : "bg-slate-50 border-slate-200 text-slate-500"
              }`}>
                <th className="py-3 px-4">Road Project</th>
                <th className="py-3 px-4">Assigned Contractor</th>
                <th className="py-3 px-4 text-right">Allocated Budget</th>
                <th className="py-3 px-4 text-right">Spent to Date</th>
                <th className="py-3 px-4">Project Progress</th>
                <th className="py-3 px-4">Deadline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {spending.map((s) => {
                const overSpent = s.spentAmount > s.allocatedBudget;
                const budgetPercent = s.allocatedBudget > 0 ? (s.spentAmount / s.allocatedBudget) * 100 : 0;
                
                return (
                  <tr key={s.id} className={`hover:bg-slate-800/15 transition-colors ${
                    isDarkMode ? "text-slate-200" : "text-slate-800"
                  }`}>
                    <td className="py-3 px-4 font-bold max-w-[200px] truncate">{s.roadName}</td>
                    <td className="py-3 px-4 font-medium flex items-center gap-1.5 text-slate-400">
                      <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                      {s.contractor}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold">₹{s.allocatedBudget.toLocaleString('en-IN')}</td>
                    <td className={`py-3 px-4 text-right font-mono font-bold ${overSpent ? 'text-rose-400' : isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                      ₹{s.spentAmount.toLocaleString('en-IN')}
                      <div className="text-[9px] text-slate-400 font-normal leading-none font-sans">
                        {budgetPercent.toFixed(0)}% metrics
                      </div>
                    </td>
                    <td className="py-3 px-4 min-w-[150px]">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-[10px] w-8 text-right">
                          {s.completionPercent}%
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-slate-950 border border-slate-800/50 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${
                              s.completionPercent === 100
                                ? "from-emerald-500 to-teal-500"
                                : overSpent
                                ? "from-rose-500 to-pink-500"
                                : "from-blue-500 to-blue-600"
                            }`}
                            style={{ width: `${s.completionPercent}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Calendar className="w-3.5 h-3.5" />
                        {s.deadline}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {spending.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">
                    No infrastructure spending ledgers discovered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
