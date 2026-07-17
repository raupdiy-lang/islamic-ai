import React from "react";
import { BookOpen, Moon, Heart, Star } from "lucide-react";

const topics = [
  { icon: BookOpen, label: "Tafsir Al-Quran", prompt: "Jelaskan tafsir Surah Al-Fatihah beserta hikmahnya" },
  { icon: Moon, label: "Panduan Shalat", prompt: "Bagaimana tata cara shalat yang benar sesuai sunnah?" },
  { icon: Heart, label: "Doa Harian", prompt: "Apa saja doa-doa harian yang dianjurkan Rasulullah SAW?" },
  { icon: Star, label: "Kisah Nabi", prompt: "Ceritakan kisah Nabi Muhammad SAW dan pelajaran yang bisa diambil" },
];

export default function SuggestedTopics({ onSelect }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6">
      <div className="text-center mb-10">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-amber-500 flex items-center justify-center mx-auto mb-5 shadow-lg">
          <span className="text-4xl text-primary-foreground">☪</span>
        </div>
        <h2 className="font-heading text-2xl font-bold text-foreground mb-1 tracking-wide">
          ISLAMIC AI
        </h2>
        <p className="text-accent-foreground/70 text-sm font-medium mb-2">
          Assalamu'alaikum
        </p>
        <p className="text-muted-foreground text-sm max-w-md">
          Saya adalah asisten AI Islami. Tanyakan apa saja tentang Al-Quran, Hadits, fiqih, sejarah Islam, dan kehidupan sehari-hari berdasarkan ajaran Islam.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
        {topics.map((topic, i) => (
          <button
            key={i}
            onClick={() => onSelect(topic.prompt)}
            className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card hover:bg-accent/10 hover:border-primary/30 transition-all duration-200 text-left group"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
              <topic.icon className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground/80">{topic.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}