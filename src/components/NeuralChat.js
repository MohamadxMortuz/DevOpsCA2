import React, { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";

// Simple markdown parser component for chat messages
const MarkdownRenderer = ({ content }) => {
  const parseMarkdown = (text) => {
    if (!text) return [];
    
    const lines = text.split('\n');
    const elements = [];
    let currentIndex = 0;

    lines.forEach((line, index) => {
      let element = null;
      const key = `line-${index}`;

      // Handle headers (# ## ###)
      if (line.startsWith('### ')) {
        element = <h3 key={key} className="text-lg font-bold text-red-300 mt-3 mb-2">{line.slice(4)}</h3>;
      } else if (line.startsWith('## ')) {
        element = <h2 key={key} className="text-xl font-bold text-red-400 mt-4 mb-2">{line.slice(3)}</h2>;
      } else if (line.startsWith('# ')) {
        element = <h1 key={key} className="text-2xl font-bold text-red-500 mt-4 mb-3">{line.slice(2)}</h1>;
      }
      // Handle numbered lists
      else if (/^\d+\.\s/.test(line)) {
        const content = line.replace(/^\d+\.\s/, '');
        const formattedContent = formatInlineMarkdown(content);
        element = (
          <div key={key} className="flex items-start gap-2 mb-1">
            <span className="text-red-400 font-bold text-sm mt-0.5">{line.match(/^\d+/)[0]}.</span>
            <span className="flex-1" dangerouslySetInnerHTML={{ __html: formattedContent }} />
          </div>
        );
      }
      // Handle bullet points
      else if (line.startsWith('- ') || line.startsWith('* ')) {
        const content = line.slice(2);
        const formattedContent = formatInlineMarkdown(content);
        element = (
          <div key={key} className="flex items-start gap-2 mb-1">
            <span className="text-red-400 mt-1">•</span>
            <span className="flex-1" dangerouslySetInnerHTML={{ __html: formattedContent }} />
          </div>
        );
      }
      // Handle empty lines
      else if (line.trim() === '') {
        element = <div key={key} className="h-2"></div>;
      }
      // Handle regular paragraphs
      else {
        const formattedContent = formatInlineMarkdown(line);
        element = <p key={key} className="mb-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: formattedContent }} />;
      }

      if (element) {
        elements.push(element);
      }
    });

    return elements;
  };

  const formatInlineMarkdown = (text) => {
    if (!text) return '';
    
    return text
      // Bold **text** or __text__
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>')
      .replace(/__(.*?)__/g, '<strong class="text-white font-bold">$1</strong>')
      // Italic *text* or _text_
      .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em class="text-gray-200 italic">$1</em>')
      .replace(/(?<!_)_([^_]+)_(?!_)/g, '<em class="text-gray-200 italic">$1</em>')
      // Code `text`
      .replace(/`([^`]+)`/g, '<code class="bg-gray-800 text-green-400 px-1 py-0.5 rounded text-sm font-mono">$1</code>')
      // Links [text](url)
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-blue-400 hover:text-blue-300 underline" target="_blank" rel="noopener noreferrer">$1</a>')
      // Movie titles in parentheses get special styling
      .replace(/\((\d{4})\)/g, '<span class="text-yellow-400 font-semibold">($1)</span>')
      // Emojis and special characters preservation
      .replace(/([🎬🍿🎭🎪🎨⭐🤣😂🎯💥🔫🚗🥊💣👻😱🩸🔪👹🌙💕🧠😈✅❌🔄🤖🚀])/g, '<span class="text-lg">$1</span>');
  };

  return <div className="space-y-1">{parseMarkdown(content)}</div>;
};

const NeuralChat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const welcome = {
      text: '# 🎬 Welcome to NEXUS Movie AI!\n\nAsk me for recommendations: comedy, action, horror, romance, or sci-fi.',
      isBot: true,
      timestamp: new Date().toLocaleTimeString(),
    };
    setTimeout(() => setMessages([welcome]), 300);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const moviePrompts = [
    "🌙 What should I watch tonight?",
    "💕 Something romantic and sweet",
    "👻 Scary movie that's actually good",
    "😂 Make me laugh with a comedy",
    "💥 High action and explosions",
  ];

  const getSmartMovieRecommendation = (userMessage) => {
    const m = userMessage.toLowerCase();
    if (m.includes('comedy') || m.includes('funny')) return '## 😂 Try: Superbad (2007) — silly teen comedy.\n\nWant more?';
    if (m.includes('action') || m.includes('explosion') || m.includes('fight')) return '## 💥 Try: Mad Max: Fury Road (2015) — non-stop action.';
    if (m.includes('horror') || m.includes('scary')) return '## 👻 Try: Get Out (2017) — smart, tense horror.';
    if (m.includes('romance') || m.includes('love')) return '## 💕 Try: The Notebook (2004) — classic tearjerker.';
    return '## 🎬 Try: Everything Everywhere All at Once (2022) — wild, genre-bending and brilliant.';
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');
    setMessages((p) => [...p, { text, isBot: false, timestamp: new Date().toLocaleTimeString() }]);
    setIsLoading(true);

    // Lightweight fallback-only implementation (no external API calls here)
    try {
      const reply = getSmartMovieRecommendation(text);
      setTimeout(() => {
        setMessages((p) => [...p, { text: reply, isBot: true, timestamp: new Date().toLocaleTimeString() }]);
      }, 500);
    } catch (err) {
      setMessages((p) => [...p, { text: 'Sorry, something went wrong.', isBot: true, timestamp: new Date().toLocaleTimeString() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Background layers */}
      <div className="fixed inset-0 bg-gradient-to-br from-black/80 via-red-900/20 to-black/80" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className={`w-72 transition-all ${showSidebar ? 'block' : 'hidden'}`}>
            <div className="bg-black/60 p-4 rounded-2xl border border-red-500/20">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-red-300 font-semibold">🍿 Quick Requests</h3>
                <button className="sm:hidden" onClick={() => setShowSidebar(false)}><X className="w-4 h-4"/></button>
              </div>
              <div className="space-y-2">
                {moviePrompts.map((p, i) => (
                  <button key={i} onClick={() => { setInput(p); setTimeout(handleSend, 100); }} className="w-full text-left p-2 rounded bg-black/40">{p}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat area */}
          <div className="flex-1">
            <div className="bg-black/60 rounded-2xl border border-red-500/20 overflow-hidden flex flex-col" style={{ height: '70vh' }}>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.isBot ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl ${m.isBot ? 'bg-gradient-to-r from-red-600/20 to-purple-600/20' : 'bg-gray-800/70'}`}>
                      {m.isBot ? <MarkdownRenderer content={m.text} /> : <p className="whitespace-pre-wrap">{m.text}</p>}
                      <div className="text-xs opacity-60 mt-2">{m.timestamp}</div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t border-red-500/20 bg-black/40">
                <div className="flex gap-3">
                  <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} className="flex-1 px-4 py-2 rounded-xl bg-gray-900/50" placeholder="Ask for movie recommendations..." />
                  <button onClick={handleSend} disabled={isLoading || !input.trim()} className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-purple-600">{isLoading ? '...' : 'Send'}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NeuralChat;