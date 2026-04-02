import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { History, Search, Trash2, Calendar, AlertCircle, CheckCircle2, ChevronRight, Filter, Download, Share2, BarChart3, PieChart as PieChartIcon, TrendingUp, User as UserIcon, FileJson, Upload } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from "recharts";
import { AnalysisRecord, User } from "../types";
import { cn } from "../lib/utils";
import { Link } from "react-router-dom";

export default function HistoryPage({ user }: { user: User | null }) {
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [filter, setFilter] = useState<"all" | "fake" | "real">("all");
  const [showStats, setShowStats] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem("truthlens_history");
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear your entire history?")) {
      localStorage.removeItem("truthlens_history");
      setHistory([]);
    }
  };

  const deleteRecord = (id: string) => {
    const updated = history.filter(r => r.id !== id);
    setHistory(updated);
    localStorage.setItem("truthlens_history", JSON.stringify(updated));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(history, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'truthlens_history.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const stats = useMemo(() => {
    const fakeCount = history.filter(r => r.isFake).length;
    const realCount = history.length - fakeCount;
    const avgConfidence = history.length > 0 ? history.reduce((acc, r) => acc + r.confidence, 0) / history.length : 0;
    
    const pieData = [
      { name: "Fake", value: fakeCount, color: "#ef4444" },
      { name: "Authentic", value: realCount, color: "#10b981" }
    ];

    // Group by date for line chart
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toLocaleDateString();
    }).reverse();

    const lineData = last7Days.map(date => ({
      date,
      count: history.filter(r => new Date(r.timestamp).toLocaleDateString() === date).length
    }));

    return { pieData, lineData, avgConfidence, fakeCount, realCount };
  }, [history]);

  const filteredHistory = history.filter(r => {
    if (filter === "fake") return r.isFake;
    if (filter === "real") return !r.isFake;
    return true;
  });

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl inline-flex text-amber-600 mb-4">
          <AlertCircle className="w-12 h-12" />
        </div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Authentication Required</h1>
        <p className="text-slate-600 max-w-md mx-auto">
          Please sign in to view and manage your analysis history. 
          Your history is securely stored and synced across your devices.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/login" className="px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all">
            Login
          </Link>
          <Link to="/register" className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-all">
            Register
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold text-slate-900 flex items-center gap-3">
            <History className="w-8 h-8 text-indigo-600" />
            Analysis History
          </h1>
          <p className="text-slate-500">View and manage your past news verifications.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {(["all", "fake", "real"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-4 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all",
                  filter === f ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowStats(!showStats)}
            className={cn(
              "p-2.5 rounded-xl transition-all border",
              showStats ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-400 border-slate-200 hover:text-indigo-600"
            )}
            title="Toggle Statistics"
          >
            <BarChart3 className="w-5 h-5" />
          </button>
          <button
            onClick={exportData}
            className="p-2.5 bg-white text-slate-400 border border-slate-200 rounded-xl hover:text-indigo-600 transition-all"
            title="Export History"
          >
            <FileJson className="w-5 h-5" />
          </button>
          <button
            onClick={clearHistory}
            className="p-2.5 bg-white text-slate-400 border border-slate-200 rounded-xl hover:text-red-500 transition-all"
            title="Clear History"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showStats && history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-12 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Distribution</h3>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.pieData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex gap-4 mt-2">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-xs font-bold text-slate-600">{stats.fakeCount} Fake</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-slate-600">{stats.realCount} Authentic</span>
                  </div>
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Activity (Last 7 Days)</h3>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.lineData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" hide />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-bold text-slate-900">{history.length} Total Checks</span>
                  </div>
                  <span className="text-xs text-slate-400">Past week</span>
                </div>
              </div>

              <div className="glass-card p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Performance</h3>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-sm font-bold text-slate-700 mb-1.5">
                        <span>Avg. Confidence</span>
                        <span>{Math.round(stats.avgConfidence)}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${stats.avgConfidence}%` }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm font-bold text-slate-700 mb-1.5">
                        <span>Truth Ratio</span>
                        <span>{Math.round((stats.realCount / (history.length || 1)) * 100)}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(stats.realCount / (history.length || 1)) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed mt-4">
                  Your statistics are calculated based on the local history stored in this browser.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {filteredHistory.length > 0 ? (
          <div className="space-y-4">
            {filteredHistory.map((record, i) => (
              <motion.div
                key={record.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card p-5 group hover:border-indigo-200 transition-all"
              >
                <div className="flex flex-col sm:flex-row gap-6">
                  <div className={cn(
                    "w-12 h-12 flex-shrink-0 rounded-2xl flex items-center justify-center",
                    record.isFake ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-600"
                  )}>
                    {record.isFake ? <AlertCircle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
                  </div>
                  
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(record.timestamp).toLocaleDateString()}
                        </span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full" />
                        <span className={cn(
                          "px-2 py-0.5 rounded-md",
                          record.isFake ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                        )}>
                          {record.isFake ? "Fake" : "Authentic"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors">
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteRecord(record.id)}
                          className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <h3 className="text-slate-900 font-semibold line-clamp-1 group-hover:text-indigo-600 transition-colors">
                      {record.text}
                    </h3>
                    
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <div className="text-sm font-bold text-slate-700">{record.confidence}%</div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Confidence</div>
                      </div>
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            record.isFake ? "bg-red-500" : "bg-emerald-500"
                          )}
                          style={{ width: `${record.confidence}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 glass-card border-dashed border-2"
          >
            <div className="p-4 bg-slate-50 rounded-full inline-flex text-slate-400 mb-6">
              <Search className="w-12 h-12" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No records found</h3>
            <p className="text-slate-500 mb-8 max-w-xs mx-auto">
              {filter === "all" 
                ? "You haven't analyzed any news yet. Start by pasting a headline on the home page."
                : `You don't have any ${filter} news records in your history.`}
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all"
            >
              Analyze News <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
