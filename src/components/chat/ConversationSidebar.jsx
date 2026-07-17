import React from "react";
import { Plus, MessageSquare, Trash2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/lib/AuthContext";
import moment from "moment";

export default function ConversationSidebar({ conversations, activeId, onSelect, onCreate, onDelete }) {
  const { user, logout } = useAuth();
  return (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      {/* Header */}
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sidebar-primary to-amber-600 flex items-center justify-center shadow-md">
            <span className="text-xl">☪</span>
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold tracking-wide text-sidebar-foreground">ISLAMIC AI</h1>
            <p className="text-xs text-sidebar-foreground/50">Asisten Islami Anda</p>
          </div>
        </div>
        <Button
          onClick={onCreate}
          className="w-full bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90 gap-2"
        >
          <Plus className="w-4 h-4" />
          Percakapan Baru
        </Button>
      </div>

      {/* Conversation List */}
      <ScrollArea className="flex-1 px-3 py-2">
        {conversations.length === 0 && (
          <p className="text-center text-sidebar-foreground/40 text-sm py-8 px-4">
            Belum ada percakapan. Mulai percakapan baru!
          </p>
        )}
        <div className="space-y-1">
          {conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              className={`group flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                activeId === conv.id
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "hover:bg-sidebar-accent/50 text-sidebar-foreground/70"
              }`}
            >
              <MessageSquare className="w-4 h-4 mt-0.5 shrink-0 opacity-60" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{conv.title}</p>
                {conv.last_message && (
                  <p className="text-xs opacity-50 truncate mt-0.5">{conv.last_message}</p>
                )}
                <p className="text-[10px] opacity-30 mt-1">
                  {moment(conv.created_date).fromNow()}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(conv.id);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-3">
        {user && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground text-sm font-medium shrink-0">
              {user.email?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">{user.email}</p>
              <p className="text-[10px] text-sidebar-foreground/40">Akun Anda</p>
            </div>
            <button
              onClick={() => logout()}
              className="p-1.5 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors"
              title="Keluar"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
        <p className="text-[10px] text-center text-sidebar-foreground/30">
          بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
        </p>
      </div>
    </div>
  );
}