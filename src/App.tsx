import React, { useState, useRef, useEffect } from "react";
import { Send, Coffee, Sparkles } from "lucide-react";

type Message = {
  id: string;
  role: "user" | "ai";
  text?: string;
  recommendations?: Recommendation[];
  isLoading?: boolean;
};

type Recommendation = {
  name: string;
  reason: string;
};

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isChatStarted = messages.length > 0;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const submitMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const userMessageDetail: Message = {
      id: Date.now().toString(),
      role: "user",
      text: userText,
    };

    const loadingMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "ai",
      isLoading: true,
    };

    setMessages((prev) => [...prev, userMessageDetail, loadingMessage]);

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ user_input: userText }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch recommendations");
      }

      const data: Recommendation[] = await response.json();

      setMessages((prev) =>
        prev
          .filter((msg) => !msg.isLoading)
          .concat({
            id: (Date.now() + 2).toString(),
            role: "ai",
            recommendations: data,
          })
      );
    } catch (error) {
      console.error(error);
      setMessages((prev) =>
        prev
          .filter((msg) => !msg.isLoading)
          .concat({
            id: (Date.now() + 2).toString(),
            role: "ai",
            text: "죄송합니다, 메뉴를 추천하는 중에 오류가 발생했습니다. 다시 시도해주세요.",
          })
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input;
    setInput("");
    await submitMessage(text);
  };

  const handleRandomClick = () => {
    submitMessage("정말 아무거나 랜덤으로 3개 추천해줘!");
  };

  return (
    <div className="flex justify-center min-h-screen bg-[#FFF0A0] font-sans p-2 sm:p-4 md:p-8">
      <div className="w-full max-w-[600px] bg-[#FFFBEE] flex flex-col shadow-2xl rounded-[3rem] overflow-hidden border-[6px] border-white/60">
        
        {/* Header */}
        <header className="bg-mega-yellow px-6 py-5 flex items-center justify-center shadow-md relative z-10 rounded-b-[2rem] mx-2 mt-2">
          <Coffee className="w-7 h-7 text-mega-brown mr-3" />
          <h1 className="text-mega-brown font-black text-xl tracking-tight">
            오늘은 메가 땡기시나요?
          </h1>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col relative overflow-hidden h-full">
          {!isChatStarted ? (
            <div className="flex-1 flex flex-col items-center justify-center space-y-8 animate-fade-in px-6 mt-12 mb-4">
              <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border-4 border-mega-yellow/40 text-mega-yellow transform transition duration-500 hover:scale-105 hover:rotate-3">
                <Coffee className="w-20 h-20" />
              </div>
              <div className="text-center space-y-3">
                <h2 className="text-2xl sm:text-3xl font-black text-mega-brown tracking-tight">어떤 음료(디저트)가 땡기시나요?</h2>
                <p className="text-mega-brown/70 font-semibold text-lg">기분, 맛, 상황을 자유롭게 알려주세요!</p>
              </div>
              
              <form
                onSubmit={handleSubmit}
                className="w-full max-w-[95%] bg-white rounded-full shadow-2xl p-2.5 border-4 border-mega-yellow focus-within:ring-4 focus-within:ring-mega-yellow/40 transition-all flex items-center mt-6"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="예: 달달하고 시원한 에이드!"
                  className="flex-1 bg-transparent border-none py-3 outline-none text-gray-800 px-4 placeholder-gray-400 text-center font-bold text-lg"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="bg-mega-yellow hover:bg-[#eacc00] text-mega-brown p-4 rounded-full flex-shrink-0 transition-transform hover:scale-110 disabled:opacity-50 disabled:hover:scale-100 shadow-md"
                >
                  <Send className="w-6 h-6" />
                </button>
              </form>
              
              <button
                onClick={handleRandomClick}
                className="mt-6 text-mega-brown/70 hover:text-mega-brown font-bold text-[15px] sm:text-base transition-colors flex items-center justify-center gap-2 group cursor-pointer"
                disabled={messages[messages.length - 1]?.isLoading}
              >
                <span>생각나는게 없다면?</span>
                <div className="bg-mega-brown text-mega-yellow px-3 py-1.5 rounded-full text-xs sm:text-sm font-black shadow-md group-hover:scale-110 transition-transform flex items-center gap-1">
                  <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" /> 랜덤 메가!
                </div>
              </button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 pt-6">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex w-full animate-fade-in ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <div className="bg-mega-yellow shadow-lg text-mega-brown px-6 py-4 rounded-[2rem] rounded-tr-lg max-w-[85%]">
                        <p className="whitespace-pre-wrap font-bold text-[15px] sm:text-base leading-relaxed">{msg.text}</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-start w-full max-w-[95%] md:max-w-[90%]">
                        <div className="flex items-center mb-3">
                          <div className="bg-mega-brown rounded-full p-2 border-2 border-mega-yellow mr-3 shadow-md">
                            <Sparkles className="w-4 h-4 text-mega-yellow" />
                          </div>
                          <span className="text-sm font-black text-mega-brown">AI 바리스타</span>
                        </div>
                        
                        {msg.isLoading ? (
                          <div className="bg-white border-2 border-mega-yellow/20 rounded-[2.5rem] rounded-tl-lg p-6 shadow-xl text-center w-full">
                            <Coffee className="w-10 h-10 text-mega-yellow mx-auto animate-bounce mb-3" />
                            <p className="text-sm sm:text-base text-mega-brown/70 font-bold">최적의 음료를 믹싱하는 중...</p>
                          </div>
                        ) : msg.text ? (
                          <div className="bg-white border-2 border-mega-yellow/20 rounded-[2.5rem] rounded-tl-lg p-6 shadow-xl w-full">
                            <p className="text-gray-800 font-medium leading-relaxed">{msg.text}</p>
                          </div>
                        ) : (
                          <div className="space-y-4 w-full">
                            <p className="text-sm sm:text-base text-mega-brown/80 font-bold ml-2">이런 메뉴는 어떠세요? 💛</p>
                            <div className="bg-white border-2 border-mega-yellow/20 rounded-[2.5rem] rounded-tl-lg p-4 sm:p-6 shadow-xl w-full space-y-6">
                              {msg.recommendations?.map((rec, idx) => (
                                <div key={idx} className="flex flex-col overflow-hidden group">
                                  <div className="flex items-start gap-4 p-4 rounded-[2rem] hover:bg-mega-yellow/10 transition-colors border border-transparent hover:border-mega-yellow/30">
                                    {/* Image Placeholder */}
                                    <div className="w-20 h-24 sm:w-24 sm:h-28 bg-[#FFF9E6] rounded-2xl flex-shrink-0 flex items-center justify-center border-2 border-mega-yellow/30 shadow-inner">
                                      <Coffee className="w-8 h-8 sm:w-10 sm:h-10 text-mega-yellow" />
                                    </div>
                                    <div className="flex-1 min-w-0 pt-1">
                                      <h3 className="font-black text-mega-brown text-lg sm:text-xl mb-2 truncate">
                                        {rec.name}
                                      </h3>
                                      <p className="text-[13px] sm:text-[14px] text-gray-600 font-medium leading-relaxed break-words">
                                        {rec.reason}
                                      </p>
                                    </div>
                                  </div>
                                  {idx < (msg.recommendations?.length || 0) - 1 && (
                                    <div className="w-full h-px bg-mega-yellow/30 my-2 rounded-full" />
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Bottom Input Area when chatting */}
              <div className="p-4 sm:p-6 bg-gradient-to-t from-[#FFFBEE] via-[#FFFBEE] to-transparent shrink-0">
                <form
                  onSubmit={handleSubmit}
                  className="flex items-end bg-white rounded-full shadow-lg border-2 border-mega-yellow focus-within:ring-4 focus-within:ring-mega-yellow/40 transition-all p-2 pl-6"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="다른 기분이나 맛도 알려주세요!"
                    className="flex-1 bg-transparent border-none py-3 outline-none text-gray-800 px-2 placeholder-gray-400 font-semibold text-[15px]"
                    disabled={messages[messages.length - 1]?.isLoading}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || messages[messages.length - 1]?.isLoading}
                    className="bg-mega-yellow hover:bg-[#eacc00] text-mega-brown p-3 sm:p-4 rounded-full flex-shrink-0 transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 shadow-sm ml-2"
                  >
                    <Send className="w-5 h-5 sm:w-6 sm:h-6" />
                  </button>
                </form>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
