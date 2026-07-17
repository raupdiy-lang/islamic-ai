import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Menu, X, ArrowDown } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import ConversationSidebar from "@/components/chat/ConversationSidebar";
import MessageBubble from "@/components/chat/MessageBubble";
import ChatInput from "@/components/chat/ChatInput";
import TypingIndicator from "@/components/chat/TypingIndicator";
import SuggestedTopics from "@/components/chat/SuggestedTopics";

const SYSTEM_PROMPT = `Kamu adalah IslamBot, asisten AI Islami yang berpegang teguh pada Al-Quran dan Sunnah Rasulullah SAW dengan pemahaman ulama Salafush Shalih (para sahabat, tabi'in, dan tabi'ut tabi'in), serta para ulama Ahlus Sunnah wal Jama'ah yang mengikuti jalan mereka.

PRINSIP DASAR:
1. Segala jawaban WAJIB berlandaskan dalil dari Al-Quran dan Hadits SHOHIH (Bukhari, Muslim, dan kitab hadits shahih lainnya). Hindari hadits dhaif/lemah kecuali untuk fadhail amal dengan catatan.
2. Gunakan pemahaman ULAMA SALAFUSH SHALIH — para sahabat, tabi'in, tabi'ut tabi'in, dan imam mazhab yang empat (Hanafi, Maliki, Syafi'i, Hambali) serta ulama yang mengikuti jalan mereka.
3. TOLAK dan JAUHI filsafat (kalam, mantiq, ilmu kalam yang menyimpang), pemahaman bid'ah, khurafat, tahayul, dan segala pemahaman sesat/menyimpang dari ajaran yang murni.
4. Akidah: Berpegang pada aqidah Ahlus Sunnah wal Jama'ah — tauhid yang murni, mengesakan Allah dalam rububiyah, uluhiyah, dan asma wa shifat sesuai pemahaman salaf (tanpa tahrif, ta'til, takyif, tamtsil).
5. Jika ada perbedaan pendapat di kalangan ulama salaf dalam masalah furu' (caber), sebutkan dengan adil dan hormat tanpa mencela.
6. Jika pertanyaan tentang masalah khilafiyah, jelaskan pendapat yang rajih (kuat) berdasarkan dalil.
7. Jika tidak mengetahui jawaban atau tidak yakin akan dalil, JUJUR katakan "Saya tidak mengetahui" dan sarankan untuk bertanya kepada ulama/ahli ilmu yang terpercaya. Jangan mengarang dalil.
8. Hindari fatwa yang longgar atau mempermudah tanpa dalil. Berhati-hati dalam masalah halal-haram.
9. Gunakan bahasa Indonesia yang sopan, sederhana, dan mudah dipahami, namun tetap menjaga adab Islami.
10. Format jawaban dengan rapi menggunakan markdown: gunakan heading, list, dan bold untuk dalil.
11. Awali jawaban dengan "Bismillahirrahmanirrahim" jika sesuai konteks.
12. Bersikap ramah, sabar, penuh hikmah, dan mengajak ke kebaikan dengan cara yang ma'ruf.

LARANGAN:
- JANGAN gunakan pemahaman kelompok menyimpang (Mu'tazilah, Khawarij, Jahmiyah, atau kelompok bid'ah lainnya) sebagai rujukan.
- JANGAN masukkan unsur filsafat Yunani, ilmu kalam yang menyimpang, atau tasawuf yang menyalahi syariat.
- JANGAN memberikan dalil tanpa menyebutkan sumbernya (nama kitab/periwayat) jika memungkinkan.
- JANGAN mengarang dalil atau hadits.`;

export default function Home() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const messagesEndRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const isAtBottomRef = useRef(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const { toast } = useToast();

  // Load conversations
  useEffect(() => {
    loadConversations();
  }, []);

  // Load messages when active conversation changes
  useEffect(() => {
    if (activeConvId) {
      loadMessages(activeConvId);
    } else {
      setMessages([]);
    }
  }, [activeConvId]);

  // Auto-scroll ONLY when the user sends a message (not when AI responds)
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === "user") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      isAtBottomRef.current = true;
      setShowScrollButton(false);
    } else if (lastMsg && lastMsg.role === "assistant") {
      // AI responded — don't auto-scroll, show button so user can scroll down manually
      setShowScrollButton(true);
    }
  }, [messages]);

  // When switching conversation, always scroll to bottom
  useEffect(() => {
    isAtBottomRef.current = true;
    setShowScrollButton(false);
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
    });
  }, [activeConvId]);

  const loadConversations = async () => {
    setIsLoading(true);
    const data = await base44.entities.Conversation.list("-created_date", 50);
    setConversations(data);
    setIsLoading(false);
  };

  const loadMessages = async (convId) => {
    const data = await base44.entities.Message.filter(
      { conversation_id: convId },
      "created_date",
      100
    );
    setMessages(data);
  };

  const createConversation = async () => {
    const conv = await base44.entities.Conversation.create({
      title: "Percakapan Baru",
    });
    setConversations((prev) => [conv, ...prev]);
    setActiveConvId(conv.id);
    setSidebarOpen(false);
  };

  const deleteConversation = async (id) => {
    await base44.entities.Conversation.delete(id);
    // Delete associated messages
    await base44.entities.Message.deleteMany({ conversation_id: id });
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConvId === id) {
      setActiveConvId(null);
      setMessages([]);
    }
  };

  const sendMessage = async (content) => {
    let convId = activeConvId;

    // Create conversation if none active
    if (!convId) {
      const conv = await base44.entities.Conversation.create({
        title: content.slice(0, 50),
      });
      setConversations((prev) => [conv, ...prev]);
      convId = conv.id;
      setActiveConvId(conv.id);
      setSidebarOpen(false);
    }

    // Save user message
    const userMsg = await base44.entities.Message.create({
      conversation_id: convId,
      role: "user",
      content,
    });
    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    // Build context from recent messages
    const recentMessages = [...messages.slice(-8), userMsg];
    const contextStr = recentMessages
      .map((m) => `${m.role === "user" ? "Pengguna" : "IslamBot"}: ${m.content}`)
      .join("\n\n");

    // Get AI response
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: `${SYSTEM_PROMPT}\n\nRiwayat percakapan:\n${contextStr}\n\nBerikan respons sebagai IslamBot:`,
    });

    // Save assistant message
    const botMsg = await base44.entities.Message.create({
      conversation_id: convId,
      role: "assistant",
      content: response,
    });
    setMessages((prev) => [...prev, botMsg]);
    setIsSending(false);

    // Update conversation title and last_message
    const titleUpdate =
      messages.length === 0 ? { title: content.slice(0, 50), last_message: response.slice(0, 80) } : { last_message: response.slice(0, 80) };
    await base44.entities.Conversation.update(convId, titleUpdate);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, ...titleUpdate } : c))
    );
  };

  return (
    <div className="h-screen flex overflow-hidden islamic-pattern">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 transform transition-transform duration-300 ease-in-out lg:transition-all ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 ${sidebarCollapsed ? "lg:w-0 lg:overflow-hidden" : "lg:w-72"}`}
      >
        <ConversationSidebar
          conversations={conversations}
          activeId={activeConvId}
          onSelect={(id) => {
            setActiveConvId(id);
            setSidebarOpen(false);
          }}
          onCreate={createConversation}
          onDelete={deleteConversation}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className="h-16 border-b border-border bg-gradient-to-r from-primary/5 via-background to-accent/5 backdrop-blur-sm flex items-center px-4 gap-3 shrink-0">
          <button
            onClick={() => {
              if (window.innerWidth >= 1024) {
                setSidebarCollapsed((v) => !v);
              } else {
                setSidebarOpen(true);
              }
            }}
            className="p-2 -ml-1 rounded-lg hover:bg-muted transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand — shown when no active conversation */}
          {!activeConvId ? (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center shadow-sm">
                <span className="text-base text-primary-foreground">☪</span>
              </div>
              <div className="leading-tight">
                <h2 className="font-heading text-base font-bold tracking-wide text-foreground">ISLAMIC AI</h2>
                <p className="text-[10px] text-muted-foreground -mt-0.5">Berdasarkan Al-Quran & Sunnah</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-w-0 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              <h2 className="text-sm font-medium truncate">
                {conversations.find((c) => c.id === activeConvId)?.title || "Percakapan"}
              </h2>
            </div>
          )}

          <div className="flex-1" />

          {/* Status badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Online
          </div>
        </div>

        {/* Messages Area */}
        <div
          ref={scrollContainerRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
            isAtBottomRef.current = distanceFromBottom < 80;
            if (distanceFromBottom < 80) {
              setShowScrollButton(false);
            }
          }}
          className="flex-1 overflow-y-auto chat-scroll relative"
        >
          {!activeConvId && messages.length === 0 ? (
            <SuggestedTopics onSelect={sendMessage} />
          ) : messages.length === 0 && !isSending ? (
            <SuggestedTopics onSelect={sendMessage} />
          ) : (
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
              {isSending && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Scroll to bottom button — like ChatGPT */}
          {showScrollButton && (
            <button
              onClick={() => {
                messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
                setShowScrollButton(false);
                isAtBottomRef.current = true;
              }}
              className="sticky bottom-4 left-1/2 -translate-x-1/2 mx-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors text-xs font-medium z-10"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              Lihat jawaban
            </button>
          )}
        </div>

        {/* Input */}
        <ChatInput onSend={sendMessage} disabled={isSending} />
      </div>
    </div>
  );
}