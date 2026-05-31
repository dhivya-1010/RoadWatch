import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertTriangle, Hammer, Coins, Map as MapIcon, User, Sparkles, LogOut,
  Moon, Sun, Landmark, Plus, ThumbsUp, Calendar, Clock, Lock, Mail,
  ChevronRight, CheckSquare, Bell, Eye, Compass, LayoutDashboard, ShieldAlert,
  ClipboardList
} from "lucide-react";

import { User as UserType, RoadIssue, RoadSpending, AnalyticsData, NotificationBroadcast, IssueComment } from "./types";
import DashboardStats from "./components/DashboardStats";
import MapComponent from "./components/MapComponent";
import IssueForm from "./components/IssueForm";
import SpendingSection from "./components/SpendingSection";
import CommentsSection from "./components/CommentsSection";
import NotificationToast from "./components/NotificationToast";
import LoadingSkeleton from "./components/LoadingSkeleton";
import { GlassFilter, GlassEffect, GlassDock, GlassButton } from "./components/ui/liquid-glass";

export default function App() {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authRole, setAuthRole] = useState<"Citizen" | "Admin">("Citizen");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Core Data States
  const [issues, setIssues] = useState<RoadIssue[]>([]);
  const [spending, setSpending] = useState<RoadSpending[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [liveNotifications, setLiveNotifications] = useState<NotificationBroadcast[]>([]);
  const [toastAlerts, setToastAlerts] = useState<NotificationBroadcast[]>([]);

  // Page Routing & View Mechanics
  const [activeView, setActiveView] = useState<"dashboard" | "map" | "spending" | "notifications">("dashboard");
  const [selectedIssue, setSelectedIssue] = useState<RoadIssue | null>(null);
  const [comments, setComments] = useState<IssueComment[]>([]);
  const [showReportForm, setShowReportForm] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  // Scrolling DOM Ref
  const mainRef = useRef<HTMLElement | null>(null);

  // Filters for issues lists
  const [issueCategoryFilter, setIssueCategoryFilter] = useState("all");
  const [issueSeverityFilter, setIssueSeverityFilter] = useState("all");
  const [issueSortBy, setIssueSortBy] = useState("newest");

  // Admin update states for selected complaints
  const [updateStatus, setUpdateStatus] = useState<"Submitted" | "Under Review" | "Repair In Progress" | "Completed">("Submitted");
  const [updateNote, setUpdateNote] = useState("");
  const [updateTeam, setUpdateTeam] = useState("");
  const [updateCompletionDate, setUpdateCompletionDate] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Synchronise authentication profile on startup
  useEffect(() => {
    const savedToken = localStorage.getItem("roadwatch_token");
    if (savedToken) {
      fetch("/api/auth/profile", {
        headers: { Authorization: `Bearer ${savedToken}` }
      })
        .then(res => {
          if (res.ok) return res.json();
          throw new Error("Stale session");
        })
        .then(data => {
          setCurrentUser(data.user);
          // Initial trigger load
          loadAllData(savedToken);
        })
        .catch(() => {
          localStorage.removeItem("roadwatch_token");
          setDataLoading(false);
        });
    } else {
      setDataLoading(false);
    }
  }, []);

  // Fetch critical modules from our Express API
  const loadAllData = async (token?: string) => {
    const activeToken = token || localStorage.getItem("roadwatch_token") || "";
    setDataLoading(true);
    try {
      // 1. Fetch Issues
      const resIssues = await fetch(`/api/issues?category=${issueCategoryFilter === "all" ? "" : issueCategoryFilter}&severity=${issueSeverityFilter === "all" ? "" : issueSeverityFilter}&sortBy=${issueSortBy}`);
      const dataIssues = await resIssues.json();
      setIssues(dataIssues);

      // 2. Fetch spending database
      const resSpending = await fetch("/api/spending");
      const dataSpending = await resSpending.json();
      setSpending(dataSpending);

      // 3. Fetch aggregated Analytics
      const resAnalytics = await fetch("/api/analytics");
      const dataAnalytics = await resAnalytics.json();
      setAnalytics(dataAnalytics);

      // 4. Fetch notifications board
      const resAlerts = await fetch("/api/notifications");
      const dataAlerts = await resAlerts.json();
      setLiveNotifications(dataAlerts);

    } catch (err) {
      console.error("Infrastructure data loading error:", err);
    } finally {
      setDataLoading(false);
    }
  };

  // Keep state matching filter updates
  useEffect(() => {
    if (currentUser) {
      loadAllData();
    }
  }, [issueCategoryFilter, issueSeverityFilter, issueSortBy]);

  // Handle Authentication submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    const isLogin = authMode === "login";
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin
      ? { email: authEmail, password: authPassword }
      : { name: authName, email: authEmail, password: authPassword, role: authRole };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Authentication failure.");
      }

      // Save token and state
      localStorage.setItem("roadwatch_token", resData.token);
      setCurrentUser(resData.user);
      
      // Dispatch entrance Toast alert
      addToast(`Logged in successfully`, `Welcome back, ${resData.user.name}! Access role: ${resData.user.role}`, "success");

      // Load all backend database contents
      loadAllData(resData.token);

    } catch (err: any) {
      setAuthError(err.message || "Credential matching failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Preset accounts triggers for streamlined testing evaluation
  const handlePresetLogin = async (role: "Citizen" | "Admin") => {
    const email = role === "Admin" ? "admin@roadwatch.org" : "citizen@roadwatch.org";
    setAuthEmail(email);
    setAuthPassword("password");
    setAuthMode("login");
    // Trigger login
    setAuthLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "password" })
      });
      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error);

      localStorage.setItem("roadwatch_token", resData.token);
      setCurrentUser(resData.user);
      addToast("Profile Authenticated", `Connected as ${resData.user.name}`, "success");
      loadAllData(resData.token);
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Sign out user Session
  const handleSignOut = () => {
    const token = localStorage.getItem("roadwatch_token");
    if (token) {
      fetch("/api/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    localStorage.removeItem("roadwatch_token");
    setCurrentUser(null);
    setAuthEmail("");
    setAuthPassword("");
    setAuthName("");
    setSelectedIssue(null);
    addToast("Session Dissolved", "Securely logged out from civic-tech portal.", "info");
  };

  // Trigger notification dispatcher toasts
  const addToast = (title: string, message: string, type: "success" | "warning" | "info" | "error" = "info") => {
    const newToast: NotificationBroadcast = {
      id: `toast_${Date.now()}`,
      title,
      message,
      type,
      timestamp: new Date().toISOString()
    };
    setToastAlerts(prev => [newToast, ...prev].slice(0, 5));
    // Auto clear after 4.5 seconds
    setTimeout(() => {
      setToastAlerts(prev => prev.filter(t => t.id !== newToast.id));
    }, 4500);
  };

  // Core Issue Reporting Form submission
  const handleReportingSubmit = async (issueData: any) => {
    const token = localStorage.getItem("roadwatch_token");
    try {
      const response = await fetch("/api/issues", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(issueData)
      });

      if (!response.ok) {
        throw new Error("Unable to record physical road complaint.");
      }

      const freshIssue = await response.json();
      setIssues(prev => [freshIssue, ...prev]);
      setShowReportForm(false);
      addToast("Report Filed", `Hazard ${freshIssue.title} dispatched containing structural verification coordinates.`, "success");
      
      // Refresh statistics counts
      loadAllData();
    } catch (err: any) {
      addToast("Filing Failed", err.message, "error");
    }
  };

  // Toggle citizen upvote tracking
  const handleIssueUpvote = async (issueId: string) => {
    const token = localStorage.getItem("roadwatch_token");
    if (!token) return;

    try {
      const response = await fetch(`/api/issues/${issueId}/upvote`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error("Upvote computation error.");

      // Synchronise local state issue upvotes
      setIssues(prev => prev.map(iss => {
        if (iss.id === issueId) {
          return { ...iss, upvotes: data.upvotes, upvotedBy: data.upvotedBy };
        }
        return iss;
      }));

      // Update selected issue detail state if open
      if (selectedIssue && selectedIssue.id === issueId) {
        setSelectedIssue(prev => prev ? { ...prev, upvotes: data.upvotes, upvotedBy: data.upvotedBy } : null);
      }

      // Add feedback
      addToast("Complaint Upvoted", `Civic verification count adjusted to ${data.upvotes} validations.`, "success");
    } catch (err: any) {
       addToast("Upvote Denied", err.message, "error");
    }
  };

  // Detailed issue inspector and Comments loader
  const handleInspectIssue = async (issue: RoadIssue) => {
    setSelectedIssue(issue);
    // Switch to dashboard view so inspector is visible even if clicked from map/other sections
    setActiveView("dashboard");
    
    // Preset admin status state match
    setUpdateStatus(issue.status);
    setUpdateTeam(issue.assignedTo || "");
    setUpdateCompletionDate(issue.estimatedCompletionDate || "");

    // Smoothly scroll the main container to the top so timeline/details are immediately in view
    setTimeout(() => {
      if (mainRef.current) {
        mainRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 50);

    // Fetch comments matching issue
    try {
      const response = await fetch(`/api/issues/${issue.id}/comments`);
      const commentData = await response.json();
      setComments(commentData);
    } catch (err) {
      console.warn("Unable to sync comments thread:", err);
    }
  };

  // Add Comment inside Active Dialog Thread
  const handlePostComment = async (text: string) => {
    if (!selectedIssue) return;
    const token = localStorage.getItem("roadwatch_token");
    try {
      const response = await fetch(`/api/issues/${selectedIssue.id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ comment: text })
      });
      const newComment = await response.json();
      if (!response.ok) throw new Error("Comment storage failure.");

      setComments(prev => [...prev, newComment]);
      addToast("Addressed Comment", "Your response was securely uploaded to public discussion thread.", "success");
    } catch (err: any) {
      addToast("Post Blocked", err.message, "error");
    }
  };

  // Authorized Admin status modifiers trigger
  const handleAdminStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue) return;
    setUpdatingStatus(true);
    const token = localStorage.getItem("roadwatch_token");

    try {
      const response = await fetch(`/api/issues/${selectedIssue.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status: updateStatus,
          note: updateNote,
          assignedTo: updateTeam,
          estimatedCompletionDate: updateCompletionDate
        })
      });

      const updatedIssue = await response.json();
      if (!response.ok) throw new Error(updatedIssue.error || "Permission constraints.");

      // Sync master state reports list
      setIssues(prev => prev.map(i => i.id === selectedIssue.id ? updatedIssue : i));
      setSelectedIssue(updatedIssue);
      setUpdateNote("");
      addToast("State Synchronised", `Report ${selectedIssue.id} updated successfully to status status [${updateStatus}]`, "success");
      
      // Reload statistics matrices
      loadAllData();
    } catch (err: any) {
      addToast("Permission Exception", err.message, "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Record newly allocated projects inside Spending Section (Admin Authorized)
  const handleAddSpendingProject = async (projectData: any) => {
    const token = localStorage.getItem("roadwatch_token");
    try {
      const response = await fetch("/api/spending", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(projectData)
      });
      const dataSpend = await response.json();
      if (!response.ok) throw new Error(dataSpend.error);

      setSpending(prev => [dataSpend, ...prev]);
      addToast("Capital allocation complete!", `Recorded ${dataSpend.roadName} for ₹${dataSpend.allocatedBudget.toLocaleString('en-IN')} INR.`, "success");
      loadAllData();
    } catch (err: any) {
      addToast("Action Blocked", err.message, "error");
    }
  };

  // Compute stats lists inline
  const totalComplaintsLogged = issues.length;
  const resolvedIssuesCount = issues.filter(i => i.status === "Completed").length;

  return (
    <div
      className={`min-h-screen font-sans transition-all duration-300 relative ${
        isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"
      }`}
      style={{
        backgroundImage: isDarkMode
          ? `linear-gradient(rgba(15, 15, 16, 0.88), rgba(15, 15, 16, 0.88)), url("https://images.unsplash.com/photo-1432251407527-504a6b4174a2?q=80&w=1480&auto=format&fit=crop&ixlib=rb-4.1.0")`
          : `linear-gradient(rgba(238, 241, 243, 0.82), rgba(238, 241, 243, 0.82)), url("https://images.unsplash.com/photo-1432251407527-504a6b4174a2?q=80&w=1480&auto=format&fit=crop&ixlib=rb-4.1.0")`,
        backgroundAttachment: "fixed",
        backgroundSize: "cover",
        backgroundPosition: "center",
        animation: "moveBackground 300s linear infinite",
      }}
    >
      <GlassFilter />
      
      {/* Toast Alert Broadcaster Overlay */}
      <NotificationToast
        notifications={toastAlerts}
        onDismiss={(id) => setToastAlerts(prev => prev.filter(t => t.id !== id))}
        isDarkMode={isDarkMode}
      />

      {/* Auth Portal View Layer (Guard screen) */}
      {!currentUser ? (
        <div className="min-h-screen flex items-center justify-center relative p-4 bg-slate-950 overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 blur-[150px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-slate-600/20 blur-[150px] rounded-full" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md p-8 rounded-3xl glass-panel relative border border-slate-800"
          >
            {/* Visual Icon Badge decoration */}
            <div className="flex flex-col items-center mb-8 text-center">
              <div className="p-3.5 rounded-2xl bg-blue-600 border border-blue-500 text-white shadow-xl">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white mt-4">
                RoadWatch
              </h1>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1.5 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-blue-400" />
                Civic Infrastructure Portal
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "signup" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Citizen Name / Nickname</label>
                  <input
                    id="auth-name"
                    type="text"
                    placeholder="Jane Doe"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs outline-none text-white focus:border-blue-500"
                    required
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    id="auth-email"
                    type="email"
                    placeholder="citizen@roadwatch.org"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full p-2.5 pl-9 bg-slate-950 border border-slate-800 rounded-lg text-xs outline-none text-white focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">Portal Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    id="auth-password"
                    type="password"
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    className="w-full p-2.5 pl-9 bg-slate-950 border border-slate-800 rounded-lg text-xs outline-none text-white focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              {authMode === "signup" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-sans">Role Selection (Testing)</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setAuthRole("Citizen")}
                      className={`flex-1 p-2 border rounded-lg text-xs font-semibold ${
                        authRole === "Citizen"
                          ? "border-blue-500 bg-blue-500/10 text-white"
                          : "border-slate-800 bg-slate-950 text-slate-400"
                      }`}
                    >
                      Citizen Reporter
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthRole("Admin")}
                      className={`flex-1 p-2 border rounded-lg text-xs font-semibold ${
                        authRole === "Admin"
                          ? "border-blue-500 bg-blue-500/10 text-white"
                          : "border-slate-800 bg-slate-950 text-slate-400"
                      }`}
                    >
                      Municipality Overseer
                    </button>
                  </div>
                </div>
              )}

              {authError && (
                <div className="p-2.5 rounded-lg border border-rose-500/10 bg-rose-500/5 text-rose-400 text-xs font-semibold text-center">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs tracking-wider transition-all shadow-lg cursor-pointer"
              >
                {authLoading ? "Synchronizing profile credentials..." : authMode === "login" ? "ENTER ROADWATCH PORTAL" : "REGISTER CITIZEN ACCOUNT"}
              </button>
            </form>

            <div className="mt-5 flex justify-between items-center text-[10px] text-slate-400 border-t border-white/5 pt-4">
              <button
                onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}
                className="hover:text-blue-400 hover:underline"
              >
                {authMode === "login" ? "Create new citizen profile" : "Return to credentials login"}
              </button>
            </div>

            {/* QUICK PRESETS ACCESS FOR ADVISERS & TESTERS */}
            <div className="mt-6 p-4 rounded-xl border border-slate-800 bg-slate-950/45 text-center space-y-2">
              <h3 className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">STREAMLINED PORTAL BYPASS (TAP TO ENTER)</h3>
              <div className="flex gap-2">
                <button
                  id="preset-citizen-btn"
                  onClick={() => handlePresetLogin("Citizen")}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold hover:bg-blue-600 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Citizen Account
                </button>
                <button
                  id="preset-admin-btn"
                  onClick={() => handlePresetLogin("Admin")}
                  className="flex-1 py-1.5 px-2 rounded-lg bg-slate-600/10 border border-slate-500/20 text-slate-300 text-[10px] font-bold hover:bg-slate-600 hover:text-white transition-all cursor-pointer shadow-sm"
                >
                  Admin Overseer
                </button>
              </div>
            </div>

          </motion.div>
        </div>
      ) : (
        /* Authenticated Main App Experience Frame */
        <div className="flex flex-col lg:flex-row min-h-screen">
          
          {/* Elegant Sidebar drawer */}
          <aside className={`w-full lg:w-68 shrink-0 border-b lg:border-b-0 lg:border-r p-6 flex flex-col justify-between backdrop-blur-xl ${
            isDarkMode ? "bg-slate-950/40 border-slate-900/55" : "bg-white/40 border-slate-200/55"
          }`}>
            <div className="space-y-8">
              {/* Civic technology branding header */}
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md">
                  <AlertTriangle className="w-5 h-5 pointer-events-none" />
                </div>
                <div>
                  <h1 className={`text-lg font-extrabold tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    RoadWatch
                  </h1>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 font-mono">
                    <CheckSquare className="w-2.5 h-2.5" />
                    Asset Integrity
                  </span>
                </div>
              </div>

              {/* Active Profile Info */}
              <div className={`p-3.5 rounded-xl border flex items-center gap-3 relative overflow-hidden ${
                isDarkMode ? "bg-slate-900/40 border-slate-900" : "bg-slate-50 border-slate-200"
              }`}>
                <div className="p-2 rounded-lg bg-blue-600/10 text-blue-400 border border-blue-600/15">
                  <User className="w-4 h-4 pointer-events-none" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-bold truncate ${isDarkMode ? "text-slate-200" : "text-slate-900"}`}>
                    {currentUser.name}
                  </p>
                  <p className="text-[9px] text-slate-400 tracking-wider font-semibold uppercase mt-0.5">
                    {currentUser.role === "Admin" ? "Municipality Admin" : "Citizen Inspector"}
                  </p>
                </div>
              </div>

              {/* Navigation Nodes */}
              <nav className="space-y-1.5">
                <button
                  id="nav-dash"
                  onClick={() => { setActiveView("dashboard"); setSelectedIssue(null); }}
                  className={`w-full text-left py-2.5 px-3.5 rounded-lg text-xs font-bold transition-all flex items-center justify-between group ${
                    activeView === "dashboard"
                      ? "bg-blue-600 text-white font-black"
                      : isDarkMode
                      ? "text-slate-400 hover:text-white hover:bg-slate-900"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <LayoutDashboard className="w-4 h-4" />
                    Insights Console
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                <button
                  id="nav-map"
                  onClick={() => { setActiveView("map"); setSelectedIssue(null); }}
                  className={`w-full text-left py-2.5 px-3.5 rounded-lg text-xs font-bold transition-all flex items-center justify-between group ${
                    activeView === "map"
                      ? "bg-blue-600 text-white font-black"
                      : isDarkMode
                      ? "text-slate-400 hover:text-white hover:bg-slate-900"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <MapIcon className="w-4 h-4" />
                    Interactive Civil Map
                  </span>
                  <span className="bg-red-500/10 text-red-400 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-red-500/15">
                    LIVE
                  </span>
                </button>

                <button
                  id="nav-spending"
                  onClick={() => { setActiveView("spending"); setSelectedIssue(null); }}
                  className={`w-full text-left py-2.5 px-3.5 rounded-lg text-xs font-bold transition-all flex items-center justify-between group ${
                    activeView === "spending"
                      ? "bg-blue-600 text-white font-black"
                      : isDarkMode
                      ? "text-slate-400 hover:text-white hover:bg-slate-900"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Landmark className="w-4 h-4" />
                    Fiscal Transparency
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                <button
                  id="nav-alerts"
                  onClick={() => { setActiveView("notifications"); setSelectedIssue(null); }}
                  className={`w-full text-left py-2.5 px-3.5 rounded-lg text-xs font-bold transition-all flex items-center justify-between group ${
                    activeView === "notifications"
                      ? "bg-blue-600 text-white font-black"
                      : isDarkMode
                      ? "text-slate-400 hover:text-white hover:bg-slate-900"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Bell className="w-4 h-4" />
                    Civic Broadcasters
                  </span>
                  <span className="bg-amber-500/10 text-amber-500 text-[9px] font-black px-1.5 py-0.5 rounded border border-amber-500/15 font-mono">
                    3 ALERT
                  </span>
                </button>
              </nav>

              {/* Quick file report action */}
              <div>
                <button
                  id="sidebar-create-report-btn"
                  onClick={() => setShowReportForm(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  file infrastructure Complaint
                </button>
              </div>
            </div>

            {/* Sidebar Controls Footer */}
            <div className="pt-6 border-t border-white/5 space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-bold">Contrast mode</span>
                <button
                  id="theme-toggle-btn"
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className={`p-2 rounded-lg border ${
                    isDarkMode
                      ? "bg-slate-900 border-slate-800 text-amber-400"
                      : "bg-slate-100 border-slate-200 text-blue-600"
                  }`}
                >
                  {isDarkMode ? <Sun className="w-4 h-4 pointer-events-none" /> : <Moon className="w-4 h-4 pointer-events-none" />}
                </button>
              </div>

              <button
                id="sidebar-signout-btn"
                onClick={handleSignOut}
                className="w-full py-2 px-3 rounded-lg border border-rose-500/15 text-rose-400 bg-rose-500/5 hover:bg-rose-600 hover:text-white font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <LogOut className="w-3.5 h-3.5 pointer-events-none" />
                Dissolve session
              </button>
            </div>

          </aside>

          {/* Main Workspace section */}
          <main ref={mainRef} className="flex-1 min-w-0 flex flex-col h-screen overflow-y-auto">
            
            {/* Top Workspace Bar */}
            <header className={`py-4 px-8 border-b flex justify-between items-center shrink-0 backdrop-blur-md ${
              isDarkMode ? "bg-slate-950/40 border-slate-900/55" : "bg-white/40 border-slate-200/55"
            }`}>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  CIVIC-TECH INTEGRATION DASHBOARD
                </span>
                <span className="text-slate-500 text-xs">•</span>
                <span className="text-xs font-semibold font-mono text-blue-400 bg-blue-400/5 border border-blue-400/10 px-2 py-0.5 rounded uppercase">
                  NODE: NYC_METRO
                </span>
              </div>
              
              <div className="text-[11px] font-mono font-bold text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                May 31, 2026 UTC
              </div>
            </header>

            {/* Dynamic workspace context body */}
            <div className="p-8 flex-1 space-y-6">

              {/* If "Compose reporting" overlay is toggled open, prioritize displaying it */}
              <AnimatePresence>
                {showReportForm && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mb-6 pointer-events-auto"
                  >
                    <IssueForm
                      onSubmit={handleReportingSubmit}
                      onCancel={() => setShowReportForm(false)}
                      isDarkMode={isDarkMode}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* If detailed report inspector is loaded, display custom split view */}
              {selectedIssue && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  
                  {/* Visual card summary with expandable pipeline */}
                  <div className={`p-6 rounded-2xl border flex flex-col justify-between ${
                    isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-lg"
                  }`}>
                    <div>
                      {/* Close Inspect state */}
                      <div className="flex justify-between items-start mb-4">
                        <span className="font-mono text-[10px] text-slate-400 font-bold uppercase">
                          COMPLAINT REF: #{selectedIssue.id}
                        </span>
                        <button
                          id="inspect-close-btn"
                          onClick={() => setSelectedIssue(null)}
                          className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-white"
                        >
                          Close Inspector
                        </button>
                      </div>

                      <h2 className={`text-xl font-extrabold max-w-full leading-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                        {selectedIssue.title}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        📍 {selectedIssue.roadName}, {selectedIssue.district} 
                        • Coordinates: <span className="font-mono font-bold text-slate-300">{selectedIssue.latitude.toFixed(4)}, {selectedIssue.longitude.toFixed(4)}</span>
                      </p>

                      <div className="flex gap-2 mt-4 flex-wrap">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          selectedIssue.severity === "critical"
                            ? "bg-red-500/10 text-red-500 border border-red-500/20"
                            : selectedIssue.severity === "medium"
                            ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {selectedIssue.severity} urgency
                        </span>
                        
                        <span className="text-[9px] font-bold bg-slate-500/15 text-slate-300 border border-slate-500/20 px-2 py-0.5 rounded uppercase tracking-wider">
                          {selectedIssue.category}
                        </span>

                        <span className={`text-[9px] font-mono font-bold px-2.5 py-0.5 rounded uppercase ${
                          selectedIssue.status === "Completed"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : selectedIssue.status === "Repair In Progress"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}>
                          Status: {selectedIssue.status}
                        </span>
                      </div>

                      {/* Photo preview element */}
                      <div className="relative rounded-2xl overflow-hidden min-h-[160px] max-h-[220px] bg-slate-950/60 mt-6 border border-white/5 shadow-inner">
                        <img src={selectedIssue.image} alt={selectedIssue.title} className="w-full h-full object-cover" />
                        
                        <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md border border-white/10 px-2 py-1 rounded-lg text-[9px] font-bold flex items-center gap-1">
                          <Eye className="w-3 h-3 text-blue-400" />
                          CITIZEN VERIFIED PHOTO
                        </div>
                      </div>

                      <p className={`text-xs leading-relaxed mt-4 font-medium ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                        {selectedIssue.description}
                      </p>

                    </div>

                    {/* Upvote controller */}
                    <div className="pt-4 border-t border-white/5 mt-6 flex justify-between items-center">
                      <div className="text-[10.5px] text-slate-400 font-semibold font-mono leading-none">
                        REPORT FILED BY: <span className="text-slate-200 font-extrabold">{selectedIssue.createdBy}</span>
                      </div>
                      
                      <button
                        id="inspect-upvote-btn"
                        onClick={() => handleIssueUpvote(selectedIssue.id)}
                        className={`py-1.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 md:gap-1.5 cursor-pointer shadow-sm relative overflow-hidden ${
                          selectedIssue.upvotedBy?.includes(currentUser.id)
                            ? "bg-blue-600 text-white border border-blue-500"
                            : "bg-blue-600/10 border border-blue-500/20 text-blue-400 hover:bg-blue-600 hover:text-white"
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5 pointer-events-none" />
                        <span>Upvote complaint ({selectedIssue.upvotes})</span>
                      </button>
                    </div>

                  </div>

                  {/* Right split view: (If Admin load status controllers, else load timeline history logs) */}
                  <div className="space-y-4 flex flex-col justify-between">
                    
                    {currentUser.role === "Admin" ? (
                      <div className={`p-6 rounded-2xl border ${
                        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-md"
                      }`}>
                        <div className="flex items-center gap-1.5 text-xs font-black text-rose-400 uppercase tracking-wider mb-4">
                          <ShieldAlert className="w-4.5 h-4.5" />
                          MUNICIPAL INTERVENTION CONTROL
                        </div>

                        <form onSubmit={handleAdminStatusUpdate} className="space-y-4">
                          <div className="grid grid-cols-2 gap-2">
                            
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Change Status Target</label>
                              <select
                                id="admin-status-select"
                                value={updateStatus}
                                onChange={(e) => setUpdateStatus(e.target.value as any)}
                                className={`w-full p-2 rounded-lg text-xs outline-none border ${
                                  isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-950"
                                }`}
                              >
                                <option value="Submitted">Submitted</option>
                                <option value="Under Review">Under Review</option>
                                <option value="Repair In Progress">Repair In Progress</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Assign Repair Squad</label>
                              <input
                                id="admin-team-input"
                                type="text"
                                placeholder="e.g. NYC Asphalt Crew #4"
                                value={updateTeam}
                                onChange={(e) => setUpdateTeam(e.target.value)}
                                className={`w-full p-2 rounded-lg text-xs outline-none border ${
                                  isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-950"
                                }`}
                              />
                            </div>

                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Est Completion Date</label>
                              <input
                                id="admin-deadline-input"
                                type="date"
                                value={updateCompletionDate}
                                onChange={(e) => setUpdateCompletionDate(e.target.value)}
                                className={`w-full p-2 rounded-lg text-xs outline-none border ${
                                  isDarkMode ? "bg-slate-950 border-slate-800 text-white font-mono" : "bg-slate-50 border-slate-200 text-slate-950 font-sans"
                                }`}
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Timeline memo description</label>
                              <input
                                id="admin-note-input"
                                type="text"
                                placeholder="Asphalt mixer dispatched to coordinates..."
                                value={updateNote}
                                onChange={(e) => setUpdateNote(e.target.value)}
                                className={`w-full p-2 rounded-lg text-xs outline-none border ${
                                  isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-950"
                                }`}
                              />
                            </div>

                          </div>

                          <button
                            id="admin-status-submit-btn"
                            type="submit"
                            disabled={updatingStatus}
                            className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-lg transition-colors cursor-pointer shadow-md"
                          >
                            {updatingStatus ? "Synchronising state files..." : "Publish Intervention Update"}
                          </button>

                        </form>
                      </div>
                    ) : (
                      /* Citizen Timeline Log display card */
                      <div className={`p-5 rounded-2xl border ${
                        isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-md"
                      }`}>
                        <h4 className="text-xs font-black tracking-wider text-blue-400 uppercase mb-4 flex items-center gap-1.5">
                          <CheckSquare className="w-4 h-4" />
                          Complaint Lifecycle Timeline
                        </h4>

                        <div className="space-y-4 pl-1">
                          {selectedIssue.timeline?.map((step, k) => (
                            <div key={k} className="flex gap-3 relative">
                              {/* Connector line */}
                              {k < selectedIssue.timeline.length - 1 && (
                                <div className={`absolute left-2.5 top-5 bottom-[-15px] w-0.5 ${isDarkMode ? "bg-slate-800" : "bg-slate-200"}`} />
                              )}
                              
                              <div className={`w-5.5 h-5.5 rounded-full flex items-center justify-center font-mono font-bold text-[9px] shrink-0 ${
                                step.status === "Completed"
                                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                                  : isDarkMode
                                    ? "bg-slate-950 border border-slate-800 text-slate-300"
                                    : "bg-slate-100 border border-slate-300 text-slate-700"
                              }`}>
                                {k + 1}
                              </div>

                              <div className="text-xs">
                                <p className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-900"}`}>{step.status}</p>
                                <p className={`text-[10px] mt-0.5 leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>{step.note}</p>
                                <span className={`text-[8px] font-mono font-bold uppercase mt-1 block ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                                  {new Date(step.timestamp).toLocaleString()}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Integrated Comments discussion board thread container */}
                    <div className={`p-6 rounded-2xl border flex-1 ${
                      isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-md"
                    }`}>
                      <CommentsSection
                        comments={comments}
                        currentUserId={currentUser.id}
                        onAddComment={handlePostComment}
                        isDarkMode={isDarkMode}
                      />
                    </div>

                  </div>

                </div>
              )}

              {/* Central Active View Layout context Router */}
              {dataLoading ? (
                <LoadingSkeleton />
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeView}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {activeView === "dashboard" && (
                      <div className="space-y-8">
                        <div>
                          <h2 className={`text-2xl font-black tracking-tight leading-none ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                            Welcome to RoadWatch
                          </h2>
                          <p className="text-xs text-slate-400 mt-1">
                            A smart full-stack civic platform managing public asset integrity, reports, and capital spend allocation
                          </p>
                        </div>

                        {analytics && (
                          <DashboardStats
                            analytics={analytics}
                            isDarkMode={isDarkMode}
                          />
                        )}

                        {/* Split panel listing reported issues below key metrics */}
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                          
                          {/* List of active complaints */}
                          <div className={`xl:col-span-2 p-6 rounded-2xl border ${
                            isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
                          }`}>
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 border-b pb-4 border-white/5">
                              <div>
                                <h3 className={`text-sm font-bold tracking-tight uppercase flex items-center gap-1.5 ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                                  <ClipboardList className="w-4.5 h-4.5 text-blue-400" />
                                  Active Infrastructure Complaints
                                </h3>
                                <p className="text-[10px] text-slate-400 mt-0.5 leading-none">
                                  Submit matching reports, view active timelines, or upvote emergency actions
                                </p>
                              </div>

                              {/* Form quick toolbar filters */}
                              <div className="flex gap-2 flex-wrap text-slate-300">
                                <select
                                  id="dashboard-filter-cat"
                                  value={issueCategoryFilter}
                                  onChange={(e) => setIssueCategoryFilter(e.target.value)}
                                  className={`py-1.5 px-2.5 rounded-lg border outline-none cursor-pointer text-[10px] font-bold ${
                                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-700"
                                  }`}
                                >
                                  <option value="all">All Category</option>
                                  <option value="Pothole">Pothole</option>
                                  <option value="Crack">Crack</option>
                                  <option value="Waterlogging">Waterlogging</option>
                                  <option value="Broken streetlight">Streetlight</option>
                                  <option value="Construction damage">Construction</option>
                                </select>

                                <select
                                  id="dashboard-filter-sev"
                                  value={issueSeverityFilter}
                                  onChange={(e) => setIssueSeverityFilter(e.target.value)}
                                  className={`py-1.5 px-2.5 rounded-lg border outline-none cursor-pointer text-[10px] font-bold ${
                                    isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200 text-slate-700"
                                  }`}
                                >
                                  <option value="all">Severity</option>
                                  <option value="low">Low</option>
                                  <option value="medium">Medium</option>
                                  <option value="critical">Critical</option>
                                </select>

                                <select
                                  id="dashboard-filter-sort"
                                  value={issueSortBy}
                                  onChange={(e) => setIssueSortBy(e.target.value)}
                                  className={`py-1.5 px-2.5 rounded-lg border outline-none cursor-pointer text-[10px] font-bold ${
                                    isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200 text-slate-700"
                                  }`}
                                >
                                  <option value="newest">Newest</option>
                                  <option value="most_upvoted">Upvotes</option>
                                  <option value="most_urgent">Urgency</option>
                                </select>
                              </div>

                            </div>

                            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                              {issues.map(iss => {
                                const isUpvotedByMe = iss.upvotedBy?.includes(currentUser.id);
                                return (
                                  <div
                                    key={iss.id}
                                    className={`p-4 rounded-xl border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 glass-panel glass-card-hover ${
                                      isDarkMode ? "" : "bg-slate-50 border-slate-200"
                                    }`}
                                  >
                                    <div className="flex items-start gap-3.5 flex-1 min-w-0">
                                      {/* Small lead square preview */}
                                      <div className="w-14 h-14 rounded-lg overflow-hidden relative shrink-0 border border-white/5 shadow-inner">
                                        <img src={iss.image} alt={iss.title} className="w-full h-full object-cover" />
                                      </div>
                                      
                                      <div className="min-w-0 flex-1">
                                        <h4 className={`text-xs font-extrabold truncate ${isDarkMode ? "text-slate-100" : "text-slate-900"}`}>
                                          {iss.title}
                                        </h4>
                                        <p className="text-[10px] text-slate-400 font-semibold mt-1 flex items-center gap-1.5 truncate">
                                          📍 {iss.roadName}, {iss.district}
                                          <span>•</span>
                                          <span>Severity:</span>
                                          <span className={`font-bold ${
                                            iss.severity === "critical" ? "text-red-500" : iss.severity === "medium" ? "text-orange-400" : "text-emerald-500"
                                          }`}>
                                            {iss.severity.toUpperCase()}
                                          </span>
                                        </p>
                                        <div className="flex gap-2 mt-2">
                                          <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                                            iss.status === "Completed"
                                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                              : iss.status === "Repair In Progress"
                                              ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                                              : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                          }`}>
                                            {iss.status}
                                          </span>
                                          <span className="text-[8.5px] font-bold bg-slate-500/10 text-slate-400 border border-slate-500/15 px-1.5 py-0.5 rounded uppercase font-mono">
                                            {iss.category}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Item controls */}
                                    <div className="flex sm:flex-col items-end gap-2 justify-between shrink-0">
                                      <button
                                        id={`iss-upvote-${iss.id}`}
                                        onClick={() => handleIssueUpvote(iss.id)}
                                        className={`py-1 px-2.5 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                                          isUpvotedByMe
                                            ? "bg-blue-600 text-white"
                                            : "bg-blue-600/10 border border-blue-500/20 text-blue-400 hover:bg-blue-600 hover:text-white"
                                        }`}
                                      >
                                        <ThumbsUp className="w-3 h-3 pointer-events-none" />
                                        <span>Confirm report ({iss.upvotes})</span>
                                      </button>

                                      <button
                                        id={`iss-inspect-${iss.id}`}
                                        onClick={() => handleInspectIssue(iss)}
                                        className="py-1 px-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                                      >
                                        Inspect Timelines
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}

                              {issues.length === 0 && (
                                <div className="py-12 text-center text-slate-500 text-xs italic border border-dashed border-slate-800 rounded-2xl">
                                  Zero matching citizen reports matched. Feel free to report!
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Quick alert feeds on sidebar dashboard */}
                          <div className={`p-6 rounded-2xl border flex flex-col justify-between ${
                            isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-white border-slate-200 shadow-sm"
                          }`}>
                            <div>
                              <h3 className="text-xs font-black tracking-wider text-blue-400 uppercase mb-4 flex items-center gap-1.5">
                                <ShieldAlert className="w-4 h-4" />
                                MUNICIPAL BROADCAST ALERT
                              </h3>

                              <div className="space-y-4">
                                {liveNotifications.map(n => (
                                  <div key={n.id} className="text-xs font-medium space-y-1 py-2 border-b border-white/5 last:border-0">
                                    <h4 className="font-extrabold text-slate-100">{n.title}</h4>
                                    <p className="text-[10px] text-slate-400 leading-normal">{n.message}</p>
                                    <span className="text-[8px] font-mono text-slate-500 block uppercase font-bold">
                                      {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <button
                              id="dashboard-full-alerts-btn"
                              onClick={() => { setActiveView("notifications"); setSelectedIssue(null); }}
                              className="w-full mt-6 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800/80 text-slate-300 text-[10px] font-extrabold tracking-wider uppercase rounded-xl transition-all cursor-pointer"
                            >
                              Check complete dispatch logs
                            </button>
                          </div>

                        </div>
                      </div>
                    )}

                    {activeView === "map" && (
                      <div className="space-y-6 h-[80vh] flex flex-col justify-stretch">
                        <div>
                          <h2 className={`text-xl font-extrabold tracking-tight leading-none ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                            Civic Infrastructure Telemetry System
                          </h2>
                          <p className="text-xs text-slate-400 mt-1">
                            Live GPS telemetry showing pothole severities, broken lights, waterlog coordinates, and resolved patches
                          </p>
                        </div>

                        <div className="flex-1 min-h-[400px]">
                          <MapComponent
                            issues={issues}
                            onSelectIssue={handleInspectIssue}
                            isDarkMode={isDarkMode}
                          />
                        </div>
                      </div>
                    )}

                    {activeView === "spending" && (
                      <div className="space-y-6">
                        <SpendingSection
                          spending={spending}
                          isAdmin={currentUser.role === "Admin"}
                          onAddProject={handleAddSpendingProject}
                          isDarkMode={isDarkMode}
                        />
                      </div>
                    )}

                    {activeView === "notifications" && (
                      <div className="space-y-6">
                        <div>
                          <h2 className={`text-xl font-extrabold tracking-tight leading-none ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                            Civic Communications & Alert Logs
                          </h2>
                          <p className="text-xs text-slate-400 mt-1">
                            Chronological history of municipal patch releases, budget announcements, and advisory reports.
                          </p>
                        </div>

                        <div className={`p-6 rounded-2xl border ${
                          isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-sm"
                        }`}>
                          <div className="space-y-4">
                            {liveNotifications.map(item => (
                              <div key={item.id} className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/60 text-xs flex gap-3">
                                <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg h-max border border-blue-500/15">
                                  <Bell className="w-4 h-4 pointer-events-none" />
                                </div>
                                <div className="space-y-1">
                                  <h4 className="font-extrabold text-slate-100">{item.title}</h4>
                                  <p className="text-slate-300 font-medium leading-relaxed max-w-2xl">{item.message}</p>
                                  <span className="text-[8px] font-mono font-bold text-slate-500 uppercase mt-2 block">
                                    Broadcast Ref: {item.id} • Posted {new Date(item.timestamp).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                  </motion.div>
                </AnimatePresence>
              )}

            </div>
          </main>

        </div>
      )}
    </div>
  );
}
