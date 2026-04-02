import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Shield, AlertCircle, CheckCircle2, Info, BarChart3, Loader2, History, ArrowRight, Sparkles, Share2, Bookmark, Clock, ChevronRight } from "lucide-react";
import { analyzeNews, AnalysisResult } from "../lib/gemini";
import { cn } from "../lib/utils";
import { User, AnalysisRecord } from "../types";
import { Link } from "react-router-dom";

export default function Home({ user }: { user: User | null }) {
  const [text, setText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recentHistory, setRecentHistory] = useState<AnalysisRecord[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem("truthlens_history");
    if (savedHistory) {
      setRecentHistory(JSON.parse(savedHistory).slice(0, 3));
    }
  }, [result]);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const analysis = await analyzeNews(text);
      setResult(analysis);
      
      const history: AnalysisRecord[] = JSON.parse(localStorage.getItem("truthlens_history") || "[]");
      const newRecord: AnalysisRecord = {
        ...analysis,
        id: crypto.randomUUID(),
        text,
        timestamp: Date.now(),
      };
      localStorage.setItem("truthlens_history", JSON.stringify([newRecord, ...history]));
    } catch (err) {
      setError("Failed to analyze the news. Please try again later.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const highlightKeywords = (text: string, keywords: string[]) => {
    if (!keywords.length) return text;
    const regex = new RegExp(`(${keywords.join("|")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, i) => 
      keywords.some(kw => kw.toLowerCase() === part.toLowerCase()) ? (
        <span key={i} className="px-1 bg-indigo-100 text-indigo-700 font-semibold rounded mx-0.5">
          {part}
        </span>
      ) : part
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Main Content */}
        <div className={cn("space-y-12", user ? "lg:col-span-8" : "lg:col-span-12 max-w-4xl mx-auto")}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center lg:text-left space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-sm font-semibold border border-indigo-100">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered Verification</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-display font-bold tracking-tight text-slate-900">
              Unmask the <span className="gradient-text">Truth</span> in Seconds
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
              Paste a news headline or article below. Our advanced AI analyzes patterns, 
              sources, and context to detect potential misinformation.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 sm:p-8 shadow-xl shadow-indigo-500/5"
          >
            <div className="space-y-4">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste news headline or article text here..."
                className="w-full h-40 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-slate-800 placeholder:text-slate-400"
              />
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5" />
                  Your analysis is private and stored in your history.
                </p>
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !text.trim()}
                  className={cn(
                    "w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg",
                    isAnalyzing || !text.trim()
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-500/20 active:scale-95"
                  )}
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      Analyze News
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}

            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <div className={cn(
                  "glass-card overflow-hidden border-2",
                  result.isFake ? "border-red-100" : "border-emerald-100"
                )}>
                  <div className={cn(
                    "px-6 py-4 flex items-center justify-between",
                    result.isFake ? "bg-red-50/50" : "bg-emerald-50/50"
                  )}>
                    <div className="flex items-center gap-3">
                      {result.isFake ? (
                        <div className="p-2 bg-red-100 rounded-lg">
                          <AlertCircle className="w-6 h-6 text-red-600" />
                        </div>
                      ) : (
                        <div className="p-2 bg-emerald-100 rounded-lg">
                          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                        </div>
                      )}
                      <div>
                        <h3 className={cn(
                          "text-lg font-bold",
                          result.isFake ? "text-red-700" : "text-emerald-700"
                        )}>
                          {result.isFake ? "Potentially Fake News" : "Likely Authentic"}
                        </h3>
                        <p className="text-sm text-slate-500">Analysis complete</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-display font-bold text-slate-900">
                        {result.confidence}%
                      </div>
                      <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Confidence</p>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">AI Reasoning</h4>
                      <p className="text-slate-600 leading-relaxed">
                        {highlightKeywords(result.explanation, result.keywords)}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-semibold text-slate-900">Credibility Score</h4>
                          <BarChart3 className="w-4 h-4 text-indigo-600" />
                        </div>
                        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${result.credibilityScore}%` }}
                            className={cn(
                              "h-full rounded-full",
                              result.credibilityScore > 70 ? "bg-emerald-500" : result.credibilityScore > 40 ? "bg-amber-500" : "bg-red-500"
                            )}
                          />
                        </div>
                        <p className="mt-2 text-xs text-slate-500">
                          Based on linguistic patterns and source verification.
                        </p>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                        <h4 className="text-sm font-semibold text-slate-900 mb-3">Key Indicators</h4>
                        <div className="flex flex-wrap gap-2">
                          {result.keywords.map((kw, i) => (
                            <span key={i} className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600">
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                      <div className="flex items-center gap-4">
                        <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors" title="Share">
                          <Share2 className="w-5 h-5" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors" title="Save">
                          <Bookmark className="w-5 h-5" />
                        </button>
                      </div>
                      {!user && (
                        <Link to="/register" className="text-sm font-medium text-indigo-600 flex items-center gap-1 hover:underline">
                          Sign up to save history <ArrowRight className="w-4 h-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar for Logged-in Users */}
        {user && (
          <div className="lg:col-span-4 space-y-8">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600" />
                  Recent Checks
                </h3>
                <Link to="/history" className="text-xs font-bold text-indigo-600 hover:underline">View All</Link>
              </div>

              <div className="space-y-4">
                {recentHistory.length > 0 ? (
                  recentHistory.map((record) => (
                    <Link
                      key={record.id}
                      to="/history"
                      className="block p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                          record.isFake ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
                        )}>
                          {record.isFake ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                            {record.text}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                            {new Date(record.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-colors" />
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-400">No recent activity</p>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6 bg-indigo-600 text-white border-indigo-500"
            >
              <h3 className="font-bold mb-2">Pro Tip</h3>
              <p className="text-sm text-indigo-100 leading-relaxed">
                You can export your entire analysis history as a JSON file from the History page for offline storage.
              </p>
              <Link
                to="/history"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white hover:underline"
              >
                Go to History <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        )}
      </div>

      {!result && !isAnalyzing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[
            { icon: Shield, title: "Secure Analysis", desc: "Your data is encrypted and never shared with third parties." },
            { icon: BarChart3, title: "Deep Insights", desc: "Get detailed reasoning and credibility scores for every check." },
            { icon: History, title: "Full History", desc: "Keep track of all your past analyses in one organized dashboard." },
          ].map((feature, i) => (
            <div key={i} className="text-center space-y-3">
              <div className="inline-flex p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-indigo-600">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900">{feature.title}</h3>
              <p className="text-sm text-slate-500">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
