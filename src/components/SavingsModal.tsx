import React, { useState, useEffect } from "react";
import { X, PiggyBank, Trash2 } from "lucide-react";
import { Savings, Beneficiary, Settings } from "../types";

interface SavingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (savings: any) => void;
  onDelete?: (id: string) => void;
  savings?: Savings;
  beneficiaries: Beneficiary[];
  savingsList: Savings[];
  settings: Settings;
  lang: "bn" | "en";
}

export const SavingsModal: React.FC<SavingsModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  savings,
  beneficiaries,
  savingsList,
  settings,
  lang
}) => {
  const isBn = lang === "bn";
  const [beneficiaryId, setBeneficiaryId] = useState("");
  const [type, setType] = useState<"deposit" | "withdraw">("deposit");
  const [amount, setAmount] = useState(500);
  const [date, setDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Search filter for beneficiaries
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filteredBeneficiaries = beneficiaries.filter((b) =>
    b.status === "active" && (
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.mobile.includes(searchQuery)
    )
  );

  const selectedBeneficiary = beneficiaries.find((b) => b.id === beneficiaryId);

  // Dynamic calculation of current member savings balance
  const [currentSavingsBalance, setCurrentSavingsBalance] = useState(0);

  useEffect(() => {
    if (beneficiaryId) {
      // If we are editing, we should calculate the balance EXCLUDING the current transaction so we know how much they can withdraw based on prior + later other transactions.
      // But actually, showing the total current balance or simply excluding the current edit item is cleaner:
      const filteredList = savings
        ? savingsList.filter((s) => s.id !== savings.id)
        : savingsList;

      const balance = filteredList
        .filter((s) => s.beneficiaryId === beneficiaryId)
        .reduce((sum, s) => sum + (s.type === "deposit" ? s.amount : -s.amount), 0);
      setCurrentSavingsBalance(balance);
    } else {
      setCurrentSavingsBalance(0);
    }
  }, [beneficiaryId, savingsList, isOpen, savings]);

  useEffect(() => {
    if (isOpen) {
      setShowDeleteConfirm(false);
      if (savings) {
        setBeneficiaryId(savings.beneficiaryId);
        setType(savings.type);
        setAmount(savings.amount);
        setDate(savings.date);
        setRemarks(savings.remarks);
        setSearchQuery("");
      } else {
        setBeneficiaryId("");
        setSearchQuery("");
        setType("deposit");
        setAmount(500);
        setDate(new Date().toISOString().split("T")[0]);
        setRemarks("");
      }
    }
  }, [isOpen, savings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!beneficiaryId) {
      alert(isBn ? "অনুগ্রহ করে একজন সুবিধাভোগী নির্বাচন করুন।" : "Please select a beneficiary.");
      return;
    }
    if (amount <= 0) {
      alert(isBn ? "টাকার পরিমাণ অবশ্যই শূন্যের চেয়ে বড় হতে হবে।" : "Amount must be greater than zero.");
      return;
    }
    if (type === "withdraw" && currentSavingsBalance < amount) {
      alert(
        isBn
          ? `অপর্যাপ্ত সঞ্চয় ব্যালেন্স! বর্তমান ব্যালেন্স: ${settings.currency}${currentSavingsBalance}`
          : `Insufficient savings balance! Current balance is ${settings.currency}${currentSavingsBalance}`
      );
      return;
    }

    onSave({
      beneficiaryId,
      date,
      type,
      amount: Number(amount),
      remarks: remarks || (type === "deposit" ? "Regular savings deposit" : "Savings withdrawal")
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-bg/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-lg shadow-2xl border border-border-cream dark:border-dark-border">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border-cream dark:border-dark-border bg-primary-cream/20 dark:bg-dark-bg/50">
          <h2 className="text-lg font-bold text-sage-accent dark:text-dark-text font-sans flex items-center gap-2">
            <PiggyBank size={20} className="text-sage-accent" />
            {savings 
              ? (isBn ? "সঞ্চয় বিবরণী পরিবর্তন" : "Edit Savings Record")
              : (isBn ? "সঞ্চয় জমা ও উত্তোলন" : "Savings Deposit & Withdrawal")
            }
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
          
          {/* Beneficiary Select searchable dropdown */}
          <div className="relative flex flex-col gap-1.5">
            <label className="font-bold text-accent-clay">
              {isBn ? "সুবিধাভোগী নির্বাচন করুন *" : "Select Beneficiary Member *"}
            </label>
            <div className="relative">
              <input
                type="text"
                disabled={!!savings}
                placeholder={
                  selectedBeneficiary
                    ? `${selectedBeneficiary.id} - ${selectedBeneficiary.name}`
                    : (isBn ? "আইডি, নাম বা মোবাইল দিয়ে খুঁজুন..." : "Search by ID, Name or Mobile...")
                }
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => !savings && setIsDropdownOpen(true)}
                className="w-full px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold disabled:bg-slate-50 dark:disabled:bg-slate-900/60 disabled:cursor-not-allowed"
              />
            </div>

            {isDropdownOpen && !savings && (
              <div className="absolute top-[100%] left-0 right-0 z-10 max-h-40 overflow-y-auto border border-border-cream dark:border-dark-border bg-white dark:bg-dark-bg shadow-lg rounded-lg mt-1 p-1">
                {filteredBeneficiaries.length === 0 ? (
                  <div className="p-3 text-center text-primary-text/40 dark:text-dark-text/40 font-bold">
                    {isBn ? "কোন সক্রিয় সুবিধাভোগী পাওয়া যায়নি" : "No active members found"}
                  </div>
                ) : (
                  filteredBeneficiaries.map((b) => (
                    <button
                      type="button"
                      key={b.id}
                      onClick={() => {
                        setBeneficiaryId(b.id);
                        setSearchQuery("");
                        setIsDropdownOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 hover:bg-primary-cream/20 dark:hover:bg-dark-bg/50 rounded flex justify-between items-center transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="font-bold text-primary-text dark:text-dark-text">{b.name}</p>
                        <p className="text-[10px] text-primary-text/40 dark:text-dark-text/40 font-bold">ID: {b.id}</p>
                      </div>
                      <span className="text-[9px] font-mono text-primary-text/40 dark:text-dark-text/40 font-bold">{b.village}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Display Current Balance if selected */}
          {selectedBeneficiary && (
            <div className="bg-primary-cream/25 dark:bg-dark-bg/40 border border-border-cream/80 dark:border-dark-border/80 p-3 rounded-xl flex justify-between items-center">
              <span className="font-bold text-sage-accent dark:text-sage-accent">
                {isBn ? "বর্তমান সঞ্চয় ব্যালেন্স:" : "Current Savings Balance:"}
              </span>
              <span className="text-sm font-extrabold text-primary-text dark:text-dark-text font-mono">
                {settings.currency} {currentSavingsBalance.toLocaleString()}
              </span>
            </div>
          )}

          {/* Transaction Type */}
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-accent-clay">
              {isBn ? "লেনদেনের ধরন" : "Transaction Type"}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType("deposit")}
                className={`py-2 px-4 rounded-lg font-bold border transition-all cursor-pointer ${
                  type === "deposit"
                    ? "bg-sage-accent/15 border-sage-accent text-sage-accent ring-1 ring-sage-accent/30"
                    : "border-border-cream dark:border-dark-border text-primary-text/60 dark:text-dark-text/60 hover:bg-primary-cream/25 dark:hover:bg-dark-bg/50"
                }`}
              >
                {isBn ? "সঞ্চয় জমা (Deposit)" : "Deposit savings"}
              </button>
              <button
                type="button"
                onClick={() => setType("withdraw")}
                className={`py-2 px-4 rounded-lg font-bold border transition-all cursor-pointer ${
                  type === "withdraw"
                    ? "bg-accent-clay/15 border-accent-clay text-accent-clay ring-1 ring-accent-clay/30"
                    : "border-border-cream dark:border-dark-border text-primary-text/60 dark:text-dark-text/60 hover:bg-primary-cream/25 dark:hover:bg-dark-bg/50"
                }`}
              >
                {isBn ? "সঞ্চয় উত্তোলন (Withdraw)" : "Withdraw savings"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Amount */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? `টাকার পরিমাণ (${settings.currency}) *` : `Transaction Amount (${settings.currency}) *`}
              </label>
              <input
                type="number"
                min="10"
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
                {isBn ? "তারিখ *" : "Date *"}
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
              {isBn ? "মন্তব্য" : "Remarks"}
            </label>
            <input
              type="text"
              placeholder={isBn ? "উদা: সাপ্তাহিক নিয়মিত সঞ্চয়" : "e.g., Weekly regular savings deposit"}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end items-center gap-3 pt-4 border-t border-border-cream dark:border-dark-border">
            {savings && onDelete && (
              <div className="mr-auto">
                {!showDeleteConfirm ? (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-extrabold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 size={14} />
                    {isBn ? "মুছে ফেলুন" : "Delete"}
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/20 p-1.5 rounded-lg border border-red-200 dark:border-red-900/40">
                    <span className="text-red-600 dark:text-red-400 font-extrabold px-1 text-[10px]">
                      {isBn ? "নিশ্চিত?" : "Confirm?"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(savings.id);
                        onClose();
                      }}
                      className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded-md text-[10px] font-extrabold transition-colors cursor-pointer"
                    >
                      {isBn ? "হ্যাঁ" : "Yes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-[10px] font-bold transition-colors cursor-pointer"
                    >
                      {isBn ? "না" : "No"}
                    </button>
                  </div>
                )}
              </div>
            )}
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
              {savings 
                ? (isBn ? "পরিবর্তন সংরক্ষণ করুন" : "Save Changes")
                : (isBn ? "লেনদেন সম্পন্ন করুন" : "Submit Savings")
              }
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
