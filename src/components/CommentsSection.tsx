import React, { useState } from "react";
import { MessageSquare, User, Send, Clock } from "lucide-react";
import { IssueComment } from "../types";

interface CommentsSectionProps {
  comments: IssueComment[];
  currentUserId: string;
  onAddComment: (text: string) => void;
  isDarkMode: boolean;
}

export default function CommentsSection({ comments, currentUserId, onAddComment, isDarkMode }: CommentsSectionProps) {
  const [commentText, setCommentText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(commentText.trim());
    setCommentText("");
  };

  return (
    <div className="space-y-4">
      <h3 className={`text-sm font-bold tracking-tight border-b pb-2 flex items-center gap-1.5 ${
        isDarkMode ? "text-slate-200 border-white/5" : "text-slate-900 border-slate-200"
      }`}>
        <MessageSquare className="w-4 h-4 text-blue-400" />
        Citizen Engagement & Discussion ({comments.length})
      </h3>

      {/* Discussion Thread */}
      <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
        {comments.map((c) => {
          const isCurrentUser = c.userId === currentUserId;
          const isMunicipalAdmin = c.userName?.toLowerCase().includes("admin") || c.userName?.toLowerCase().includes("municipality") || c.userName?.toLowerCase().includes("super");
          
          return (
            <div
              key={c.id}
              className={`p-3 rounded-lg border text-xs space-y-1.5 transition-all ${
                isCurrentUser
                  ? isDarkMode
                    ? "bg-blue-500/5 border-blue-500/20 ml-6"
                    : "bg-blue-50/50 border-blue-100 ml-6"
                  : isMunicipalAdmin
                  ? "bg-emerald-500/5 border-emerald-500/15"
                  : isDarkMode
                  ? "bg-slate-950/40 border-slate-800"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="flex justify-between items-center text-[10px]">
                <div className="flex items-center gap-1.5 font-extrabold">
                  <div className={`p-1 rounded-full ${isMunicipalAdmin ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-500/10 text-slate-400"}`}>
                    <User className="w-3 h-3" />
                  </div>
                  <span className={isMunicipalAdmin ? "text-emerald-400 font-extrabold" : "text-slate-300"}>
                    {c.userName}
                  </span>
                  {isMunicipalAdmin && (
                    <span className="bg-emerald-500/10 text-emerald-400 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-500/15 uppercase">
                      OFFICER
                    </span>
                  )}
                  {isCurrentUser && (
                    <span className="bg-blue-500/10 text-blue-400 text-[8px] font-bold px-1.5 py-0.5 rounded border border-blue-500/15 uppercase">
                      YOU
                    </span>
                  )}
                </div>
                <div className="text-slate-400 flex items-center gap-1 font-mono">
                  <Clock className="w-3 h-3" />
                  {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
              <p className={`leading-relaxed ${isDarkMode ? "text-slate-300" : "text-slate-700"} font-medium`}>
                {c.comment}
              </p>
            </div>
          );
        })}

        {comments.length === 0 && (
          <div className="py-8 text-center text-slate-500 text-xs italic">
            No public discourse has commenced. Be the first to advise on this issue!
          </div>
        )}
      </div>

      {/* Comment Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          id="comment-input-text"
          type="text"
          placeholder="Add comments or notify repair status..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className={`flex-1 p-2.5 rounded-lg text-xs outline-none border transition-all ${
            isDarkMode
              ? "bg-slate-950 border-slate-800 text-slate-100 focus:border-blue-500/60"
              : "bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
          }`}
        />
        <button
          id="comment-submit-btn"
          type="submit"
          className="p-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-colors flex items-center justify-center cursor-pointer shadow-sm"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
