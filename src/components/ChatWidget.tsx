import { useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { MessageCircle, X, Send, Bot, User, Loader2, Trash2, Sparkles } from "lucide-react";

type ChatMessage = {
  id: string;
  userId: string;
  role: "user" | "agent" | "system";
  text: string;
  ts: number;
};

const backendUrl = (import.meta as any).env?.VITE_BACKEND_URL || "http://localhost:3001";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [someoneTyping, setSomeoneTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const socket = useMemo(() => {
    if (socketRef.current) return socketRef.current;
    const s = io(backendUrl, {
      transports: ["websocket", "polling"],
      autoConnect: false,
      withCredentials: true,
      auth: { role: "user" },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });
    socketRef.current = s;
    return s;
  }, []);

  useEffect(() => {
    if (!open) return;
    // Fetch backend config to see whether AI is configured
    (async () => {
      try {
        const res = await fetch(`${backendUrl}/api/config`);
        if (res.ok) {
          const data = await res.json();
          setAiConfigured(!!data?.aiConfigured);
        } else {
          setAiConfigured(false);
        }
      } catch (e) {
        setAiConfigured(false);
      }
    })();
    if (!socket.connected) {
      setIsLoading(true);
      // Fetch backend config once on mount so we can decide whether to show the chat UI
      useEffect(() => {
        (async () => {
          try {
            const res = await fetch(`${backendUrl}/api/config`);
            if (res.ok) {
              const data = await res.json();
              setAiConfigured(!!data?.aiConfigured);
            } else {
              setAiConfigured(false);
            }
          } catch (e) {
            setAiConfigured(false);
          }
        })();
      }, []);

      socket.connect();
    }

    const onConnect = () => {
      setConnected(true);
      setIsLoading(false);
      // Add welcome message
      if (messages.length === 0) {
        setMessages([{
          id: `welcome-${Date.now()}`,
          userId: "system",
          role: "system",
          text: "👋 Hello! I'm your AI career assistant. How can I help you today?",
          ts: Date.now()
        }]);
      }
    };
    const onDisconnect = () => {
      setConnected(false);
      setIsLoading(false);
    };
    const onMessage = (msg: ChatMessage) => {
      setMessages((m) => {
        // Prevent duplicate messages
        const exists = m.some(existing => 
          existing.id === msg.id || 
          (existing.text === msg.text && 
           existing.role === msg.role && 
           Math.abs(existing.ts - msg.ts) < 1000)
        );
        if (exists) return m;
        return [...m, msg];
      });
      setIsLoading(false);
    };
    const onSystem = (sys: any) => {
      if (sys?.text) {
        setMessages((m) => [
          ...m,
          { id: `sys-${sys.ts}`, userId: "system", role: "system", text: sys.text, ts: sys.ts || Date.now() }
        ]);
      }
    };
    const onTyping = (p: { userId: string; role: string; isTyping: boolean }) => {
      setSomeoneTyping(!!p?.isTyping);
    };
    const onConnectError = (err: any) => {
      setIsLoading(false);
      setConnected(false);
      const errorMsg = err?.message || "Unable to connect to the server.";
      console.error('Socket.IO connection error:', err);
      
      setMessages((m) => {
        // Only show error if it's not already shown
        const lastMsg = m[m.length - 1];
        if (lastMsg?.text?.includes('Connection error') || lastMsg?.text?.includes('Unable to connect')) {
          return m;
        }
        return [
          ...m,
          { 
            id: `sys-err-${Date.now()}`, 
            userId: "system", 
            role: "system", 
            text: `⚠️ Connection error: ${errorMsg}\n\n💡 Make sure the backend server is running on http://localhost:3001`, 
            ts: Date.now() 
          }
        ];
      });
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("message", onMessage);
    socket.on("system", onSystem);
    socket.on("typing", onTyping);
    socket.on("connect_error", onConnectError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("message", onMessage);
      socket.off("system", onSystem);
      socket.off("typing", onTyping);
      socket.off("connect_error", onConnectError);
    };
  }, [open, socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, open, someoneTyping]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      socket.emit("typing", typing);
    }, 300);
    return () => clearTimeout(t);
  }, [typing, open, socket]);

  const send = () => {
    const text = input.trim();
    if (!text || isLoading || !connected) return;
    
    setIsLoading(true);
    socket.emit("message", { text });
    setInput("");
    setTyping(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const retryConnection = () => {
    if (socket.connected) {
      socket.disconnect();
    }
    setConnected(false);
    setIsLoading(true);
    socket.connect();
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open ? (
        // If we know AI is not configured, don't show the chat button — show action buttons instead
        aiConfigured === false ? (
          <div className="flex flex-col items-end gap-2">
            <Button
              onClick={() => { window.location.href = '/assessments'; }}
              className="shadow-lg rounded-md px-3 py-2 bg-primary text-white hover:bg-primary/90"
            >
              Take assessment
            </Button>
            <Button
              variant="ghost"
              onClick={() => { window.location.href = '/careers'; }}
              className="rounded-md px-3 py-2"
            >
              Browse careers
            </Button>
          </div>
        ) : (
          // While we are checking backend config, show a disabled spinner button to avoid blank opens
          aiConfigured === null ? (
            <Button
              disabled
              className="shadow-lg rounded-full h-14 w-14 p-0 bg-primary/60 transition-all duration-300"
              size="icon"
              title="Checking AI status..."
            >
              <Loader2 className="h-6 w-6 animate-spin" />
            </Button>
          ) : (
            <Button 
              onClick={() => setOpen(true)} 
              className="shadow-lg rounded-full h-14 w-14 p-0 bg-primary hover:bg-primary/90 transition-all duration-300 hover:scale-110"
              size="icon"
            >
              <MessageCircle className="h-6 w-6" />
            </Button>
          )
        )
      ) : (
        <Card className="w-[22rem] sm:w-[28rem] shadow-2xl border border-gray-200 bg-background flex flex-col h-[32rem] animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-gradient-to-r from-primary/5 to-primary/10">
            <div className="flex items-center gap-2">
              <div className={cn(
                "h-2 w-2 rounded-full",
                connected ? "bg-green-500 animate-pulse" : "bg-gray-400"
              )} />
              <div className="flex flex-col">
                <div className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Career Assistant
                </div>
                <div className="text-xs text-muted-foreground">
                  {connected ? "Online • AI Powered" : isLoading ? "Connecting..." : "Offline"}
                  {!connected && !isLoading && (
                    <button
                      onClick={retryConnection}
                      className="ml-2 text-primary hover:underline text-xs"
                      title="Retry connection"
                    >
                      (Retry)
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={clearChat}
                  className="h-8 w-8"
                  title="Clear chat"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setOpen(false)}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gradient-to-b from-background to-muted/20">
            {aiConfigured === false && (
              <div className="mb-2 px-3 py-2 rounded-md bg-yellow-50 text-yellow-800 text-xs border border-yellow-100 text-center">
                AI assistance is currently offline. You can still browse careers and take the career assessment.
              </div>
            )}
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground px-4">
                <Bot className="h-12 w-12 mb-4 opacity-50" />
                <p className="text-sm font-medium">Start a conversation with your AI career assistant</p>
                <p className="text-xs mt-2">Ask about career paths, skills, or assessments</p>
                <div className="mt-6 space-y-2 w-full max-w-xs">
                  <p className="text-xs font-semibold text-foreground mb-2">Try asking:</p>
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => {
                        setInput("What careers are best for someone interested in technology?");
                        setTyping(true);
                      }}
                      className="text-xs p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-left"
                    >
                      💻 "What careers are best for someone interested in technology?"
                    </button>
                    <button
                      onClick={() => {
                        setInput("How do I know which career path is right for me?");
                        setTyping(true);
                      }}
                      className="text-xs p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-left"
                    >
                      🎯 "How do I know which career path is right for me?"
                    </button>
                    <button
                      onClick={() => {
                        setInput("What skills do I need for a career in data science?");
                        setTyping(true);
                      }}
                      className="text-xs p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-left"
                    >
                      📊 "What skills do I need for a career in data science?"
                    </button>
                    <button
                      onClick={() => {
                        setInput("Can you help me understand my career assessment results?");
                        setTyping(true);
                      }}
                      className="text-xs p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-left"
                    >
                      📋 "Can you help me understand my career assessment results?"
                    </button>
                  </div>
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div 
                key={m.id} 
                className={cn(
                  "flex gap-2 animate-in fade-in slide-in-from-bottom-2",
                  m.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {m.role !== "user" && m.role !== "system" && (
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}
                <div className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm",
                  m.role === "user" 
                    ? "bg-primary text-primary-foreground rounded-br-sm" 
                    : m.role === "system"
                    ? "bg-muted/50 text-muted-foreground border border-dashed"
                    : "bg-muted rounded-bl-sm"
                )}>
                  {m.userId === "gemini" && m.role === "agent" && (
                    <div className="flex items-center gap-1 mb-1">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/20 text-primary font-medium">AI</span>
                    </div>
                  )}
                  <div className="whitespace-pre-wrap break-words">{m.text}</div>
                  <div className="mt-1.5 text-[10px] opacity-60 flex items-center gap-1">
                    {m.role === "user" && <User className="h-3 w-3" />}
                    {new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                {m.role === "user" && (
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                )}
              </div>
            ))}
            {someoneTyping && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground animate-in fade-in">
                <Bot className="h-3 w-3" />
                <span>Assistant is typing</span>
                <Loader2 className="h-3 w-3 animate-spin" />
              </div>
            )}
            {isLoading && !someoneTyping && messages.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground animate-in fade-in">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>AI is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t bg-background">
            <div className="flex gap-2">
              <Input
                placeholder="Ask about careers, skills, or assessments..."
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setTyping(e.target.value.length > 0);
                }}
                onKeyDown={handleKeyDown}
                disabled={!connected || isLoading}
                className="flex-1"
                onFocus={() => {
                  if (!open) setOpen(true);
                }}
              />
              <Button 
                onClick={send} 
                disabled={!input.trim() || !connected || isLoading}
                size="icon"
                className="shrink-0"
                title={!connected ? "Connecting..." : "Send message"}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}


