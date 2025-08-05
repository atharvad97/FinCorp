import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function Chat() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem("chat_history");
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [username, setUsername] = useState("User");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const hasWelcomedRef = useRef(false);
  const chatEndRef = useRef(null);
  const navigate = useNavigate();
  const session_token = localStorage.getItem("session_token");

  const welcomeMessages = [
    "👋 Are you worried about your financial future and do not know how to have a stable lifestyle?",
    "💡 If all these concerns worry you, then I can help you with financial planning.",
    "📊 I’ve worked with individuals & families to deliver services that help build, preserve, and manage wealth.",
    "🎯 Let me help you build your financial goals.",
  ];

  const quizQuestions = [
    {
      question: "What does SIP stand for in investing?",
      options: ["Systematic Investment Plan", "Secure Income Portfolio", "Stock Indexed Performance"],
      answer: "Systematic Investment Plan",
    },
    {
      question: "What is a good credit score range?",
      options: ["300-500", "500-700", "700-900"],
      answer: "700-900",
    },
    {
      question: "Which of these is a Deutsche Bank product?",
      options: ["Fixed Deposit", "Equity Savings Fund", "SmartWealth Investment"],
      answer: "SmartWealth Investment",
    },
  ];

  useEffect(() => {
    if (!session_token) return navigate("/");
    fetchUsername();
  }, []);

  const fetchUsername = async () => {
    try {
      const res = await fetch("https://backend-314485200500.europe-west1.run.app/username", {
        headers: { Authorization: `Bearer ${session_token}` },
      });
      const data = await res.json();
      if (data.username) setUsername(data.username);

      if (!hasWelcomedRef.current) {
        hasWelcomedRef.current = true;
        showWelcomeMessages();
      }
    } catch (err) {
      if (!hasWelcomedRef.current) {
        hasWelcomedRef.current = true;
        showWelcomeMessages();
      }
    }
  };

  const showWelcomeMessages = async () => {
    for (let msg of welcomeMessages) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessages(prev => [...prev, { prompt: "", response: msg }]);
    }
  };

  const sendMessage = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("https://backend-314485200500.europe-west1.run.app/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, session_token }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, { prompt, response: data.response }]);
        setPrompt("");
      } else {
        alert(data.detail || "Failed to get response");
      }
    } catch {
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const startVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window)) {
      alert("Your browser doesn't support voice input.");
      return;
    }
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      setPrompt(event.results[0][0].transcript);
    };
    recognition.start();
  };

  const clearConversation = async () => {
    if (!window.confirm("Are you sure you want to clear the conversation?")) return;

    try {
      const res = await fetch(`https://backend-314485200500.europe-west1.run.app/clear-chat?session_token=${session_token}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages([]);
        localStorage.removeItem("chat_history");
      } else {
        alert("Failed to clear chat.");
      }
    } catch (err) {
      alert("Error clearing chat.");
    }
  };

  const handleQuizAnswer = (option) => {
    const correct = quizQuestions[quizIndex].answer === option;
    const feedback = correct
      ? `✅ Correct! "${option}" is the right answer.`
      : `❌ Oops! The correct answer is "${quizQuestions[quizIndex].answer}".`;

    setMessages(prev => [...prev, { prompt: "", response: feedback }]);

    setTimeout(() => {
      if (quizIndex + 1 < quizQuestions.length) {
        setQuizIndex(quizIndex + 1);
      } else {
        setQuizCompleted(true);
      }
    }, 1000);
  };

  useEffect(() => {
    localStorage.setItem("chat_history", JSON.stringify(messages));
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div
      className={`min-h-screen flex flex-col sm:flex-row ${
        darkMode ? "bg-gray-900 text-white" : "bg-blue-100 text-black"
      } transition-all duration-500`}
    >
      {/* Sidebar for quiz */}
      <div className="sm:w-1/4 p-4 bg-yellow-50 border-r border-gray-300">
        <h2 className="text-lg font-bold mb-4 text-blue-800">🧠 Financial Quiz</h2>
        {!quizCompleted ? (
          <>
            <p className="font-medium mb-2">{quizQuestions[quizIndex].question}</p>
            {quizQuestions[quizIndex].options.map((opt, i) => (
              <button
                key={i}
                className="block w-full text-left bg-white border border-gray-300 hover:bg-blue-100 p-2 rounded mb-2"
                onClick={() => handleQuizAnswer(opt)}
              >
                {opt}
              </button>
            ))}
          </>
        ) : (
          <p className="text-green-600 font-semibold">🎉 Quiz Completed! Great job!</p>
        )}
      </div>

      {/* Main chat content */}
      <div className="flex-grow flex flex-col">
        <header className="text-center p-4 shadow-md bg-blue-800 text-white font-bold text-xl">
          Welcome, {username}! Your Deutsche Bank Financial Assistant 💼
          <button onClick={handleLogout} className="ml-4 px-4 py-1 bg-red-600 text-white rounded hover:bg-red-700">
            Logout
          </button>
          <button onClick={() => setDarkMode(!darkMode)} className="ml-4 px-4 py-1 bg-gray-600 text-white rounded">
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
        </header>

        <div className="flex-grow overflow-y-auto p-4">
          {messages.map((msg, i) => (
            <div key={i} className="mb-4 animate-fade-in-up">
              {msg.prompt && (
                <div className="bg-blue-200 rounded-lg p-2 text-right italic font-medium shadow-md max-w-lg ml-auto">
                  {msg.prompt}
                </div>
              )}
              {msg.response && (
                <div className="bg-gray-100 rounded-lg p-2 text-left font-medium shadow-md max-w-lg mr-auto mt-1">
                  {msg.response}
                </div>
              )}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 bg-white shadow-inner flex flex-col sm:flex-row gap-2 items-center justify-center">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyPress}
            className="flex-grow p-2 border border-gray-300 rounded resize-none focus:outline-none focus:ring focus:ring-blue-400"
            rows={2}
            placeholder="Type your question..."
          />
          <div className="flex gap-2 mt-2 sm:mt-0">
            <button
              onClick={sendMessage}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Thinking..." : "Send"}
            </button>
            <button
              onClick={startVoiceInput}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              🎤
            </button>
            <button
              onClick={clearConversation}
              className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded"
            >
              🧹 Clear Chat
            </button>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(20px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up {
            animation: fadeInUp 0.6s ease-out both;
          }
        `}
      </style>
    </div>
  );
}