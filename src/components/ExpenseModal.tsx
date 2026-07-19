import React, { useState, useEffect } from "react";
import { X, Receipt } from "lucide-react";
import { Expense, Settings } from "../types";

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (expense: Omit<Expense, "id">) => void;
  settings: Settings;
  lang: "bn" | "en";
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  settings,
  lang
}) => {
  const isBn = lang === "bn";
  const [head, setHead] = useState("Utilities");
  const [amount, setAmount] = useState(1000);
  const [date, setDate] = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => {
    if (isOpen) {
      setHead("Utilities");
      setAmount(1000);
      setDate(new Date().toISOString().split("T")[0]);
      setRemarks("");
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      alert(isBn ? "টাকার পরিমাণ অবশ্যই ০ এর বেশি হতে হবে।" : "Expense amount must be greater than zero.");
      return;
    }

    onSave({
      head,
      amount: Number(amount),
      date,
      remarks: remarks || `${head} expense recorded`
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-bg/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-md shadow-2xl border border-border-cream dark:border-dark-border">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border-cream dark:border-dark-border bg-primary-cream/20 dark:bg-dark-bg/50">
          <h2 className="text-lg font-bold text-sage-accent dark:text-dark-text font-sans flex items-center gap-2">
            <Receipt size={20} className="text-sage-accent" />
            {isBn ? "নতুন ব্যয় রেকর্ড করুন" : "Record New Expense"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-primary-text/40 hover:bg-primary-cream/40 dark:hover:bg-dark-bg/50 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs font-sans">
          
          {/* Expense Head dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-accent-clay">
              {isBn ? "ব্যয়ের খাত নির্বাচন করুন *" : "Select Expense Head *"}
            </label>
            <select
              value={head}
              onChange={(e) => setHead(e.target.value)}
              className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-sans cursor-pointer"
            >
              <option value="Utilities">{isBn ? "ইউটিলিটি বিল (Utilities)" : "Utilities"}</option>
              <option value="Salaries">{isBn ? "কর্মকর্তাদের বেতন (Salaries)" : "Salaries"}</option>
              <option value="Office Rent">{isBn ? "অফিস ভাড়া (Office Rent)" : "Office Rent"}</option>
              <option value="Stationery">{isBn ? "স্টেশনারি ও খাতা (Stationery)" : "Stationery"}</option>
              <option value="Travel">{isBn ? "ভ্রমণ ভাতা / ফিল্ড ভিজিট (Travel)" : "Travel"}</option>
              <option value="Miscellaneous">{isBn ? "বিবিধ খরচ (Miscellaneous)" : "Miscellaneous"}</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Amount */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? `টাকার পরিমাণ (${settings.currency}) *` : `Expense Amount (${settings.currency}) *`}
              </label>
              <input
                type="number"
                min="1"
                step="50"
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg font-mono font-bold text-primary-text dark:text-dark-text"
              />
            </div>

            {/* Date */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "ব্যয়ের তারিখ *" : "Expense Date *"}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
              />
            </div>
          </div>

          {/* Remarks */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-accent-clay">
              {isBn ? "খরচের বিবরণ / মন্তব্য" : "Expense Details / Remarks"}
            </label>
            <textarea
              rows={2}
              placeholder={isBn ? "খরচের বিবরণ লিখুন..." : "Enter details about the expense payment..."}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border-cream dark:border-dark-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-primary-text/60 hover:bg-primary-cream/40 dark:text-dark-text/60 dark:hover:bg-dark-bg/60 rounded-lg font-bold cursor-pointer"
            >
              {isBn ? "বাতিল" : "Cancel"}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-sage-accent hover:bg-sage-accent/90 text-white rounded-lg font-extrabold shadow-xs cursor-pointer"
            >
              {isBn ? "সংরক্ষণ করুন" : "Save Expense"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
