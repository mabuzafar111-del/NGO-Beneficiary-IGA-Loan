import React, { useState, useEffect } from "react";
import { Database, Download, RefreshCw, FolderOpen, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { BackupLog, Settings } from "../types";

interface SystemBackupViewProps {
  settings: Settings;
  lang: "bn" | "en";
}

export const SystemBackupView: React.FC<SystemBackupViewProps> = ({ settings, lang }) => {
  const isBn = lang === "bn";
  const [backups, setBackups] = useState<BackupLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [notify, setNotify] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  // Custom Backup Target Folder simulation
  const [backupFolder, setBackupFolder] = useState("C:\\ProgramData\\NGO_IGA_System\\Backups");
  const [isEditingFolder, setIsEditingFolder] = useState(false);
  const [newFolderInput, setNewFolderInput] = useState("");
  const [confirmRestorePath, setConfirmRestorePath] = useState<string | null>(null);

  const fetchBackupLogs = async () => {
    try {
      const response = await fetch("/api/backups");
      const data = await response.json();
      setBackups(data || []);
    } catch (error) {
      console.error("Error fetching backup logs", error);
    }
  };

  useEffect(() => {
    fetchBackupLogs();
  }, []);

  const triggerBackup = async () => {
    setLoading(true);
    setNotify(null);
    try {
      const response = await fetch("/api/backups/create", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Backup failed");

      setNotify({
        type: "success",
        text: isBn ? "ডাটাবেজ সফলভাবে ব্যাকআপ করা হয়েছে!" : "Database successfully backed up!"
      });
      fetchBackupLogs();
    } catch (err: any) {
      setNotify({ type: "error", text: err.message || "Failed to create backup" });
    } finally {
      setLoading(false);
    }
  };

  const restoreFromBackup = async (filePath: string) => {
    setLoading(true);
    setNotify(null);
    try {
      const response = await fetch("/api/backups/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filePath })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Restore failed");

      setNotify({
        type: "success",
        text: isBn ? "সিস্টেম ডাটাবেজ সফলভাবে রিস্টোর করা হয়েছে!" : "System restored from backup successfully! Reloading..."
      });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      setNotify({ type: "error", text: err.message || "Failed to restore database" });
    } finally {
      setLoading(false);
    }
  };

  const handleFolderSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFolderInput.trim()) {
      setBackupFolder(newFolderInput.trim());
      setIsEditingFolder(false);
      setNotify({
        type: "success",
        text: isBn ? "ব্যাকআপ ডিরেক্টরি সফলভাবে আপডেট করা হয়েছে!" : "Backup target directory updated!"
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 font-sans text-primary-text dark:text-dark-text">
      
      {/* Notifications */}
      {notify && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-bold ${
          notify.type === "success"
            ? "bg-sage-accent/10 dark:bg-sage-accent/10 border-sage-accent/30 text-sage-accent"
            : "bg-accent-clay/10 dark:bg-accent-clay/10 border-accent-clay/30 text-accent-clay"
        }`}>
          {notify.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <p>{notify.text}</p>
        </div>
      )}

      {/* Main Panel */}
      <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-2xl p-6 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left column: Trigger and settings */}
        <div className="md:col-span-1 space-y-5">
          <div className="text-center p-5 bg-primary-cream/25 dark:bg-dark-bg/40 rounded-2xl border border-border-cream/80 dark:border-dark-border/80 flex flex-col items-center">
            <Database size={40} className="text-sage-accent mb-3" />
            <h4 className="font-extrabold text-xs uppercase tracking-wide text-primary-text dark:text-dark-text">
              {isBn ? "ডাটাবেজ ব্যাকআপ ইঞ্জিন" : "Offline Backup Engine"}
            </h4>
            <p className="text-[10px] text-primary-text/60 dark:text-dark-text/60 font-semibold mt-1 mb-4 leading-normal">
              {isBn ? "ক্যাশ, ঋণ ও সঞ্চয় ডাটার দৈনিক অফলাইন স্ন্যাপশট।" : "Local relational snapshot of all operational client portfolios."}
            </p>
            
            <button
              onClick={triggerBackup}
              disabled={loading}
              className="w-full py-2 bg-sage-accent hover:bg-sage-accent/90 disabled:bg-sage-accent/60 text-white rounded-lg text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 uppercase tracking-wider select-none cursor-pointer"
            >
              <Download size={14} />
              {loading ? (isBn ? "সংরক্ষণ হচ্ছে..." : "Processing...") : (isBn ? "ওয়ান-ক্লিক ব্যাকআপ" : "One-Click Backup")}
            </button>
          </div>

          {/* Backup Folder config */}
          <div className="bg-primary-cream/25 dark:bg-dark-bg/40 rounded-2xl p-4 border border-border-cream/80 dark:border-dark-border/80 space-y-3">
            <div className="flex items-center gap-2 text-accent-clay font-bold">
              <FolderOpen size={14} />
              <span className="text-[10px] font-bold uppercase tracking-wider">
                {isBn ? "ব্যাকআপ গন্তব্য ফোল্ডার" : "Backup target path"}
              </span>
            </div>

            {isEditingFolder ? (
              <form onSubmit={handleFolderSave} className="space-y-2">
                <input
                  type="text"
                  value={newFolderInput}
                  onChange={(e) => setNewFolderInput(e.target.value)}
                  className="w-full px-2 py-1.5 border border-border-cream dark:border-dark-border rounded-md text-[10px] font-mono dark:bg-dark-bg text-primary-text dark:text-dark-text"
                  required
                />
                <div className="flex gap-1.5 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsEditingFolder(false)}
                    className="px-2 py-1 rounded text-[9px] font-bold text-primary-text/60 dark:text-dark-text/60 bg-primary-cream hover:bg-primary-cream/80 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded text-[9px] font-bold text-white bg-sage-accent hover:bg-sage-accent/90 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-2">
                <p className="text-[10px] font-mono text-primary-text/60 dark:text-dark-text/60 font-semibold break-all leading-relaxed bg-white dark:bg-dark-bg p-2 rounded-lg border border-border-cream dark:border-dark-border/50">
                  {backupFolder}
                </p>
                <button
                  onClick={() => {
                    setNewFolderInput(backupFolder);
                    setIsEditingFolder(true);
                  }}
                  className="text-[10px] text-sage-accent hover:underline font-extrabold cursor-pointer"
                >
                  {isBn ? "ফোল্ডার পরিবর্তন করুন" : "Choose custom folder path"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Logs and history */}
        <div className="md:col-span-2 space-y-4">
          <h4 className="font-extrabold text-xs uppercase tracking-wide text-accent-clay">
            {isBn ? "ঐতিহাসিক ব্যাকআপ স্ন্যাপশট লগ" : "Backup History Snapshot Log"}
          </h4>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
            {backups.length === 0 ? (
              <div className="text-center py-10 text-primary-text/40 dark:text-dark-text/40 font-bold">
                No backup snapshots recorded yet. Click the trigger button to create one.
              </div>
            ) : (
              backups.map((log, i) => (
                <div
                  key={i}
                  className="p-3 bg-primary-cream/25 dark:bg-dark-bg/40 border border-border-cream/80 dark:border-dark-border/80 rounded-xl flex items-center justify-between gap-4 hover:border-sage-accent/30 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-primary-text/40 dark:text-dark-text/40 text-[11px] font-semibold">
                      <Clock size={12} />
                      <span className="font-mono">{new Date(log.date).toLocaleString()}</span>
                    </div>
                    <p className="text-[10px] font-mono text-primary-text/50 dark:text-dark-text/50 font-bold truncate max-w-[280px]">
                      {log.filePath}
                    </p>
                    <span className="inline-block px-2 py-0.5 rounded-[4px] bg-sage-accent/10 text-sage-accent dark:bg-sage-accent/10 dark:text-sage-accent font-bold text-[8.5px] uppercase tracking-wider">
                      Trigger: {log.trigger}
                    </span>
                  </div>

                  {confirmRestorePath === log.filePath ? (
                    <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/20 p-1.5 rounded-lg border border-red-200 dark:border-red-900/40">
                      <span className="text-red-600 dark:text-red-400 font-extrabold px-1 text-[9px]">
                        {isBn ? "ওভাররাইট নিশ্চিত?" : "Confirm?"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmRestorePath(null);
                          restoreFromBackup(log.filePath);
                        }}
                        className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded-md text-[9px] font-extrabold transition-all cursor-pointer"
                      >
                        {isBn ? "হ্যাঁ" : "Yes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRestorePath(null)}
                        className="px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-[9px] font-bold transition-all cursor-pointer"
                      >
                        {isBn ? "না" : "No"}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmRestorePath(log.filePath)}
                      disabled={loading}
                      className="py-1 px-3 bg-accent-clay hover:bg-accent-clay/90 disabled:bg-accent-clay/60 text-white border border-accent-clay/20 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1 uppercase select-none cursor-pointer"
                    >
                      <RefreshCw size={10} />
                      {isBn ? "রিস্টোর" : "Restore"}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
