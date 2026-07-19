import React, { useState, useEffect } from "react";
import { X, Calculator, Trash2 } from "lucide-react";
import { Loan, Beneficiary, Settings } from "../types";

interface LoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (loan: any) => void;
  onDelete?: (id: string) => void;
  loan?: Loan;
  beneficiaries: Beneficiary[];
  settings: Settings;
  lang: "bn" | "en";
}

export const LoanModal: React.FC<LoanModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  loan,
  beneficiaries,
  settings,
  lang
}) => {
  const isBn = lang === "bn";
  const [beneficiaryId, setBeneficiaryId] = useState("");
  const [loanType, setLoanType] = useState("Small Business");
  const [loanAmount, setLoanAmount] = useState(20000);
  const [interestRate, setInterestRate] = useState(10); // 10%
  const [serviceCharge, setServiceCharge] = useState(2); // 2%
  const [disbursementDate, setDisbursementDate] = useState("");
  const [installmentType, setInstallmentType] = useState<"weekly" | "monthly">("weekly");
  const [totalInstallments, setTotalInstallments] = useState(44);
  const [installmentAmount, setInstallmentAmount] = useState(0);

  // Search filter for beneficiaries
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Filter list
  const filteredBeneficiaries = beneficiaries.filter((b) =>
    b.status === "active" && (
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.mobile.includes(searchQuery)
    )
  );

  const selectedBeneficiary = beneficiaries.find((b) => b.id === beneficiaryId);

  // Trigger calculation when inputs change
  useEffect(() => {
    // Standard Flat Rate Microcredit Equation:
    // Total Repayable = Principal + Flat Interest
    // Interest = Principal * (Rate / 100)
    // Installment Amount = Total Repayable / Total Installments
    const interestSum = (loanAmount * interestRate) / 100;
    const totalRepayable = loanAmount + interestSum;
    const instAmt = totalInstallments > 0 ? Math.ceil(totalRepayable / totalInstallments) : 0;
    setInstallmentAmount(instAmt);
  }, [loanAmount, interestRate, totalInstallments]);

  // Adjust defaults when installment type changes
  useEffect(() => {
    if (!loan) {
      if (installmentType === "weekly") {
        setTotalInstallments(44);
      } else {
        setTotalInstallments(12);
      }
    }
  }, [installmentType, loan]);

  useEffect(() => {
    if (isOpen) {
      if (loan) {
        setBeneficiaryId(loan.beneficiaryId);
        setSearchQuery("");
        setLoanType(loan.loanType);
        setLoanAmount(loan.loanAmount);
        setInterestRate(loan.interestRate);
        setServiceCharge(loan.serviceCharge);
        setDisbursementDate(loan.disbursementDate);
        setInstallmentType(loan.installmentType);
        setTotalInstallments(loan.totalInstallments);
      } else {
        setBeneficiaryId("");
        setSearchQuery("");
        setLoanType("Small Business");
        setLoanAmount(20000);
        setInterestRate(10);
        setServiceCharge(2);
        setDisbursementDate(new Date().toISOString().split("T")[0]);
        setInstallmentType("weekly");
        setTotalInstallments(44);
      }
    }
  }, [isOpen, loan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!beneficiaryId) {
      alert(isBn ? "অনুগ্রহ করে একজন সুবিধাভোগী নির্বাচন করুন।" : "Please select a beneficiary.");
      return;
    }
    if (loanAmount <= 0 || totalInstallments <= 0) {
      alert(isBn ? "ঋণের পরিমাণ এবং কিস্তি সংখ্যা সঠিক নয়।" : "Invalid loan amount or installment counts.");
      return;
    }

    onSave({
      beneficiaryId,
      loanType,
      loanAmount: Number(loanAmount),
      interestRate: Number(interestRate),
      serviceCharge: Number(serviceCharge),
      disbursementDate,
      installmentType,
      installmentAmount,
      totalInstallments: Number(totalInstallments)
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-bg/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-2xl shadow-2xl border border-border-cream dark:border-dark-border">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border-cream dark:border-dark-border bg-primary-cream/20 dark:bg-dark-bg/50">
          <h2 className="text-lg font-bold text-sage-accent dark:text-dark-text font-sans flex items-center gap-2">
            <Calculator size={20} className="text-sage-accent" />
            {loan
              ? (isBn ? "আইজিএ ঋণ তথ্য সংশোধন করুন" : "Edit IGA Loan Details")
              : (isBn ? "নতুন আইজিএ ঋণ বিতরণ করুন" : "Disburse New IGA Loan")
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
        <form onSubmit={handleSubmit} className="p-6 space-y-6 text-xs font-sans">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Beneficiary Selection Search Block */}
            <div className="sm:col-span-2 relative flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "সুবিধাভোগী নির্বাচন করুন *" : "Select Beneficiary Member *"}
              </label>
              
              {/* Fake select search input */}
              <div className="relative">
                <input
                  type="text"
                  disabled={!!loan}
                  placeholder={
                    selectedBeneficiary
                      ? `${selectedBeneficiary.id} - ${selectedBeneficiary.name} (${selectedBeneficiary.mobile})`
                      : (isBn ? "আইডি, নাম বা মোবাইল দিয়ে খুঁজুন..." : "Search by ID, Name or Mobile...")
                  }
                  value={searchQuery}
                  onChange={(e) => {
                    if (loan) return;
                    setSearchQuery(e.target.value);
                    setIsDropdownOpen(true);
                  }}
                  onFocus={() => {
                    if (loan) return;
                    setIsDropdownOpen(true);
                  }}
                  className="w-full px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-sans disabled:opacity-80 disabled:bg-primary-cream/10"
                />
                
                {selectedBeneficiary && searchQuery === "" && (
                  <span className="absolute right-3 top-2.5 text-[10px] font-extrabold bg-sage-accent/10 text-sage-accent dark:bg-sage-accent/20 px-2 py-0.5 rounded">
                    {isBn ? "নির্বাচিত" : "Selected"}
                  </span>
                )}
              </div>

              {/* Dropdown list */}
              {isDropdownOpen && (
                <div className="absolute top-[100%] left-0 right-0 z-10 max-h-48 overflow-y-auto border border-border-cream dark:border-dark-border bg-white dark:bg-dark-bg shadow-lg rounded-lg mt-1 p-1">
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
                        className="w-full text-left px-3 py-2 hover:bg-primary-cream/20 dark:hover:bg-dark-bg/50 rounded-md flex justify-between items-center transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="font-bold text-primary-text dark:text-dark-text">{b.name}</p>
                          <p className="text-[10px] text-primary-text/40 dark:text-dark-text/40 font-bold">ID: {b.id} | {b.village}</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-accent-clay">{b.mobile}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Loan Type */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "উপার্জনমূলক কাজের ধরন (Loan Type)" : "IGA Sector / Loan Type"}
              </label>
              <select
                value={loanType}
                onChange={(e) => setLoanType(e.target.value)}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold cursor-pointer"
              >
                <option value="Small Business">{isBn ? "ক্ষুদ্র ব্যবসা (Small Business)" : "Small Business"}</option>
                <option value="Agriculture">{isBn ? "কৃষি চাষাবাদ (Agriculture)" : "Agriculture"}</option>
                <option value="Poultry Farming">{isBn ? "হাঁস-মুরগি পালন (Poultry)" : "Poultry Farming"}</option>
                <option value="Cattle Rearing">{isBn ? "গবাদি পশু পালন (Cattle)" : "Cattle Rearing"}</option>
                <option value="Tailoring Equipment">{isBn ? "দর্জি বিজ্ঞান (Tailoring)" : "Tailoring Equipment"}</option>
                <option value="Handicrafts">{isBn ? "হস্তশিল্প (Handicrafts)" : "Handicrafts"}</option>
              </select>
            </div>

            {/* Disbursement Date */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "ঋণ বিতরণের তারিখ" : "Disbursement Date"}
              </label>
              <input
                type="date"
                required
                value={disbursementDate}
                onChange={(e) => setDisbursementDate(e.target.value)}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
              />
            </div>

            {/* Loan Amount */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? `ঋণের পরিমাণ (${settings.currency})` : `Disbursed Principal Amount (${settings.currency})`}
              </label>
              <input
                type="number"
                min="1000"
                step="500"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg font-mono font-bold text-primary-text dark:text-dark-text"
              />
            </div>

            {/* Repayment Cycle */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "পরিশোধের কিস্তির ধরন" : "Installment Cycle"}
              </label>
              <select
                value={installmentType}
                onChange={(e) => setInstallmentType(e.target.value as any)}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold cursor-pointer"
              >
                <option value="weekly">{isBn ? "সাপ্তাহিক (Weekly)" : "Weekly"}</option>
                <option value="monthly">{isBn ? "মাসিক (Monthly)" : "Monthly"}</option>
              </select>
            </div>

            {/* Interest Rate */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "সুদের হার - ফ্ল্যাট (%)" : "Flat Interest Rate (%)"}
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value))}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
              />
            </div>

            {/* Service Charge */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "সার্ভিস চার্জ (%)" : "Admin Service Charge (%)"}
              </label>
              <input
                type="number"
                min="0"
                max="10"
                value={serviceCharge}
                onChange={(e) => setServiceCharge(Number(e.target.value))}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
              />
            </div>

            {/* Total Installment Counts */}
            <div className="flex flex-col gap-1.5">
              <label className="font-bold text-accent-clay">
                {isBn ? "সর্বমোট কিস্তি সংখ্যা" : "Total Installments Count"}
              </label>
              <input
                type="number"
                min="1"
                value={totalInstallments}
                onChange={(e) => setTotalInstallments(Number(e.target.value))}
                className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-sage-accent dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold font-mono"
              />
            </div>

            {/* Estimated Installment Amount (ReadOnly) */}
            <div className="flex flex-col gap-1.5 bg-primary-cream/25 dark:bg-dark-bg/40 p-2.5 rounded-lg border border-border-cream/80 dark:border-dark-border/80">
              <span className="font-bold text-sage-accent dark:text-sage-accent block text-[10px] uppercase tracking-wider">
                {isBn ? "হিসাবকৃত কিস্তির পরিমাণ" : "Calculated Installment Amount"}
              </span>
              <span className="text-sm font-extrabold text-primary-text dark:text-dark-text font-mono">
                {settings.currency} {installmentAmount.toLocaleString()}
              </span>
            </div>

          </div>

          {/* Real-time Math Summary Box */}
          <div className="bg-primary-cream/25 dark:bg-dark-bg/30 border border-border-cream/80 dark:border-dark-border/80 p-4 rounded-xl space-y-2">
            <h4 className="font-extrabold text-sage-accent dark:text-sage-accent text-[10.5px] uppercase tracking-wider mb-2">
              {isBn ? "ঋণ পরিশোধের খসড়া বিবরণী" : "Repayment Summary Draft"}
            </h4>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-primary-text/50 dark:text-dark-text/50 font-bold text-[10px]">{isBn ? "বিতরণকৃত আসল" : "Principal"}</p>
                <p className="font-bold text-primary-text dark:text-dark-text font-mono">
                  {settings.currency}{loanAmount.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-primary-text/50 dark:text-dark-text/50 font-bold text-[10px]">{isBn ? "মোট ফ্ল্যাট সুদ" : "Flat Interest"}</p>
                <p className="font-bold text-primary-text dark:text-dark-text font-mono">
                  {settings.currency}{((loanAmount * interestRate) / 100).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-primary-text/50 dark:text-dark-text/50 font-bold text-[10px]">{isBn ? "মোট পরিশোধযোগ্য" : "Total Repayable"}</p>
                <p className="font-extrabold text-sage-accent dark:text-sage-accent font-mono">
                  {settings.currency}{(loanAmount + (loanAmount * interestRate) / 100).toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end items-center gap-3 pt-4 border-t border-border-cream dark:border-dark-border">
            {loan && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(loan.id);
                  onClose();
                }}
                className="mr-auto px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-extrabold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 size={14} />
                {isBn ? "ঋণ মুছে ফেলুন" : "Delete Loan"}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-primary-text/60 hover:bg-primary-cream/40 dark:text-dark-text/60 dark:hover:bg-dark-bg/60 rounded-lg font-bold transition-colors cursor-pointer"
            >
              {isBn ? "বাতিল" : "Cancel"}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-sage-accent hover:bg-sage-accent/90 text-white rounded-lg font-extrabold shadow-xs transition-colors cursor-pointer"
            >
              {loan 
                ? (isBn ? "সংরক্ষণ করুন" : "Save Changes") 
                : (isBn ? "ঋণ মঞ্জুর করুন" : "Approve & Disburse")
              }
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
