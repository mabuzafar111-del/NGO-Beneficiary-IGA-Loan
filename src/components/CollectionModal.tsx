import React, { useState, useEffect } from "react";
import { X, Landmark, Trash2 } from "lucide-react";
import { Loan, Beneficiary, Collection, Settings } from "../types";

interface CollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (collection: any) => void;
  onDelete?: (id: string) => void;
  collection?: Collection;
  loans: Loan[];
  beneficiaries: Beneficiary[];
  settings: Settings;
  lang: "bn" | "en";
}

export const CollectionModal: React.FC<CollectionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  collection,
  loans,
  beneficiaries,
  settings,
  lang
}) => {
  const isBn = lang === "bn";
  const [loanId, setLoanId] = useState("");
  const [amountPaid, setAmountPaid] = useState(0);
  const [penaltyAmount, setPenaltyAmount] = useState(0);
  const [installmentNo, setInstallmentNo] = useState(1);
  const [date, setDate] = useState("");
  const [remarks, setRemarks] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Search filter for loans
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Get active loans
  const activeLoans = loans.filter((l) => l.status === "running" || l.status === "overdue");

  // Filter list by linked member details
  const filteredLoans = activeLoans.filter((l) => {
    const b = beneficiaries.find((x) => x.id === l.beneficiaryId);
    if (!b) return false;
    const query = searchQuery.toLowerCase();
    return (
      l.id.toLowerCase().includes(query) ||
      b.name.toLowerCase().includes(query) ||
      b.id.toLowerCase().includes(query) ||
      b.mobile.includes(searchQuery)
    );
  });

  const selectedLoan = loans.find((l) => l.id === loanId);
  const selectedBeneficiary = selectedLoan
    ? beneficiaries.find((b) => b.id === selectedLoan.beneficiaryId)
    : null;

  // Set default values when loan changes or collection changes
  useEffect(() => {
    if (collection) {
      setLoanId(collection.loanId);
      setAmountPaid(collection.amountPaid);
      setPenaltyAmount(collection.penaltyAmount);
      setInstallmentNo(collection.installmentNo);
      setDate(collection.date);
      setRemarks(collection.remarks);
    } else if (selectedLoan) {
      setAmountPaid(selectedLoan.installmentAmount);
      setInstallmentNo(selectedLoan.paidInstallments + 1);
    } else {
      setAmountPaid(0);
      setInstallmentNo(1);
    }
  }, [loanId, isOpen, collection]);

  useEffect(() => {
    if (isOpen) {
      setShowDeleteConfirm(false);
      if (collection) {
        setLoanId(collection.loanId);
        setAmountPaid(collection.amountPaid);
        setPenaltyAmount(collection.penaltyAmount);
        setInstallmentNo(collection.installmentNo);
        setDate(collection.date);
        setRemarks(collection.remarks);
        setSearchQuery("");
      } else {
        setLoanId("");
        setSearchQuery("");
        setPenaltyAmount(0);
        setDate(new Date().toISOString().split("T")[0]);
        setRemarks("");
      }
    }
  }, [isOpen, collection]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanId) {
      alert(isBn ? "অনুগ্রহ করে একটি সক্রিয় ঋণ হিসাব নির্বাচন করুন।" : "Please select an active loan account.");
      return;
    }
    if (amountPaid <= 0) {
      alert(isBn ? "টাকার পরিমাণ অবশ্যই ০ এর বেশি হতে হবে।" : "Repayment amount must be greater than zero.");
      return;
    }

    onSave({
      loanId,
      beneficiaryId: selectedLoan!.beneficiaryId,
      date,
      amountPaid: Number(amountPaid),
      penaltyAmount: Number(penaltyAmount),
      installmentNo: Number(installmentNo),
      remarks: remarks || `Loan installment payment #${installmentNo}`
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
            <Landmark size={20} className="text-sage-accent" />
            {isBn ? "ঋণ কিস্তি আদায় করুন" : "Collect Loan Installment"}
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
          
          {/* Active Loan Selection dropdown */}
          <div className="relative flex flex-col gap-1.5">
            <label className="font-bold text-accent-clay">
              {isBn ? "সক্রিয় ঋণ হিসাব নির্বাচন করুন *" : "Select Active Loan Account *"}
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder={
                  selectedLoan && selectedBeneficiary
                    ? `${selectedLoan.id} - ${selectedBeneficiary.name} (${selectedLoan.loanType})`
                    : (isBn ? "ঋণ আইডি, সদস্য নাম বা মোবাইল দিয়ে খুঁজুন..." : "Search by Loan ID, Member Name or Mobile...")
                }
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                className="w-full px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
              />
            </div>

            {isDropdownOpen && (
              <div className="absolute top-[100%] left-0 right-0 z-10 max-h-40 overflow-y-auto border border-border-cream dark:border-dark-border bg-white dark:bg-dark-bg shadow-lg rounded-lg mt-1 p-1">
                {filteredLoans.length === 0 ? (
                  <div className="p-3 text-center text-primary-text/40 dark:text-dark-text/40 font-bold">
                    {isBn ? "কোন সক্রিয় কিস্তিযোগ্য ঋণ হিসাব পাওয়া যায়নি" : "No active loan records found"}
                  </div>
                ) : (
                  filteredLoans.map((l) => {
                    const b = beneficiaries.find((x) => x.id === l.beneficiaryId);
                    return (
                      <button
                        type="button"
                        key={l.id}
                        onClick={() => {
                          setLoanId(l.id);
                          setSearchQuery("");
                          setIsDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-primary-cream/20 dark:hover:bg-dark-bg/50 rounded flex justify-between items-center transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="font-bold text-primary-text dark:text-dark-text">{l.id} - {b?.name}</p>
                          <p className="text-[10px] text-primary-text/40 dark:text-dark-text/40 font-bold">
                            {l.loanType} | Installment: {settings.currency}{l.installmentAmount}
                          </p>
                        </div>
                        <span className="text-[9px] font-mono font-bold bg-sage-accent/10 text-sage-accent dark:bg-sage-accent/20 px-2 py-0.5 rounded">
                          {l.paidInstallments}/{l.totalInstallments}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Display Loan Status Panel if selected */}
          {selectedLoan && selectedBeneficiary && (
            <div className="bg-primary-cream/25 dark:bg-dark-bg/40 p-3 rounded-xl border border-border-cream/80 dark:border-dark-border/80 space-y-2">
              <h4 className="font-extrabold text-sage-accent dark:text-sage-accent text-[10px] uppercase tracking-wider">
                {isBn ? "ঋণ হিসাব বিবরণী" : "Selected Loan Repayment Statement"}
              </h4>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-primary-text dark:text-dark-text font-bold">
                <p>
                  <span className="text-primary-text/40 dark:text-dark-text/40">{isBn ? "মোট ঋণ পরিমাণ:" : "Disbursed Amount:"}</span>{" "}
                  <strong className="font-mono">{settings.currency}{selectedLoan.loanAmount.toLocaleString()}</strong>
                </p>
                <p>
                  <span className="text-primary-text/40 dark:text-dark-text/40">{isBn ? "পরিশোধিত কিস্তি:" : "Paid Installments:"}</span>{" "}
                  <strong>{selectedLoan.paidInstallments} / {selectedLoan.totalInstallments}</strong>
                </p>
                <p>
                  <span className="text-primary-text/40 dark:text-dark-text/40">{isBn ? "নির্ধারিত কিস্তি ফি:" : "Scheduled Installment:"}</span>{" "}
                  <strong className="font-mono">{settings.currency}{selectedLoan.installmentAmount}</strong>
                </p>
                <p>
                  <span className="text-primary-text/40 dark:text-dark-text/40">{isBn ? "ঋণ পরিশোধের ধরন:" : "Payment Cycle:"}</span>{" "}
                  <strong className="capitalize">{selectedLoan.installmentType}</strong>
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Installment No (Auto suggest but editable) */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "কিস্তি নম্বর *" : "Installment Number *"}
              </label>
              <input
                type="number"
                min="1"
                required
                value={installmentNo}
                onChange={(e) => setInstallmentNo(Number(e.target.value))}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
              />
            </div>

            {/* Date */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "আদায়ের তারিখ *" : "Collection Date *"}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
              />
            </div>

            {/* Repayment Amount */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? `আদায়কৃত টাকা (${settings.currency}) *` : `Collected Amount (${settings.currency}) *`}
              </label>
              <input
                type="number"
                min="1"
                step="50"
                required
                value={amountPaid}
                onChange={(e) => setAmountPaid(Number(e.target.value))}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg font-mono font-bold text-primary-text dark:text-dark-text"
              />
            </div>

            {/* Penalty Fees */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? `বিলম্ব জরিমানা / অন্যান্য ফি (${settings.currency})` : `Penalty / Late Fees (${settings.currency})`}
              </label>
              <input
                type="number"
                min="0"
                step="10"
                value={penaltyAmount}
                onChange={(e) => setPenaltyAmount(Number(e.target.value))}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg font-mono font-bold text-accent-clay"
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
              placeholder={isBn ? "উদা: সময়মত কিস্তি পরিশোধিত" : "e.g. Regular installment paid on schedule"}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end items-center gap-3 pt-4 border-t border-border-cream dark:border-dark-border">
            {collection && onDelete && (
              <div className="mr-auto">
                {!showDeleteConfirm ? (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-extrabold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 size={14} />
                    {isBn ? "রসিদ মুছুন" : "Delete Receipt"}
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/20 p-1.5 rounded-lg border border-red-200 dark:border-red-900/40">
                    <span className="text-red-600 dark:text-red-400 font-extrabold px-1 text-[10px]">
                      {isBn ? "মুছে ফেলবেন?" : "Delete?"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(collection.id);
                        onClose();
                      }}
                      className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white rounded-md text-[10px] font-extrabold transition-colors cursor-pointer"
                    >
                      {isBn ? "হ্যাঁ, মুছুন" : "Confirm"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md text-[10px] font-bold transition-colors cursor-pointer"
                    >
                      {isBn ? "না" : "Cancel"}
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
              {collection 
                ? (isBn ? "সংরক্ষণ করুন" : "Save Changes") 
                : (isBn ? "কিস্তি আদায় সম্পন্ন করুন" : "Submit Collection")
              }
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
