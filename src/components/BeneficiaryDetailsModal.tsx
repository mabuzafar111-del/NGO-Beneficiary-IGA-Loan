import React, { useState } from "react";
import { X, Users, Calendar, Phone, Shield, MapPin, Briefcase, Award, Heart, TrendingUp, PiggyBank, Landmark, Printer, Edit } from "lucide-react";
import { Beneficiary, Loan, Savings, Collection, Settings } from "../types";

interface BeneficiaryDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  beneficiary: Beneficiary;
  loans: Loan[];
  savingsList: Savings[];
  collectionsList: Collection[];
  settings: Settings;
  lang: "bn" | "en";
  onPrintCard?: (beneficiary: Beneficiary) => void;
  onEditSavings?: (savings: Savings) => void;
  onPrintSavings?: (savings: Savings) => void;
}

export function BeneficiaryDetailsModal({
  isOpen,
  onClose,
  beneficiary,
  loans,
  savingsList,
  collectionsList,
  settings,
  lang,
  onPrintCard,
  onEditSavings,
  onPrintSavings
}: BeneficiaryDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "loans" | "savings" | "collections">("profile");

  if (!isOpen) return null;

  const isBn = lang === "bn";

  // Filter lists related to this beneficiary
  const memberLoans = loans.filter((l) => l.beneficiaryId === beneficiary.id);
  const memberSavings = savingsList.filter((s) => s.beneficiaryId === beneficiary.id);
  const memberCollections = collectionsList.filter((c) => c.beneficiaryId === beneficiary.id);

  // Calculate stats
  const totalSavingsDeposit = memberSavings
    .filter((s) => s.type === "deposit")
    .reduce((sum, s) => sum + s.amount, 0);
  const totalSavingsWithdraw = memberSavings
    .filter((s) => s.type === "withdraw")
    .reduce((sum, s) => sum + s.amount, 0);
  const currentSavingsBalance = totalSavingsDeposit - totalSavingsWithdraw;

  const totalLoansCount = memberLoans.length;
  const totalLoansAmount = memberLoans.reduce((sum, l) => sum + l.loanAmount, 0);
  const activeLoansAmount = memberLoans
    .filter((l) => l.status === "running" || l.status === "overdue")
    .reduce((sum, l) => sum + l.loanAmount, 0);
  const outstandingAmount = memberLoans
    .filter((l) => l.status === "running" || l.status === "overdue")
    .reduce((sum, l) => sum + l.dueAmount, 0);

  const totalCollectedAmount = memberCollections.reduce((sum, c) => sum + c.amountPaid, 0);
  const totalPenaltyCollected = memberCollections.reduce((sum, c) => sum + c.penaltyAmount, 0);

  // Calculate age
  const calculateAge = (dobString: string) => {
    if (!dobString) return "-";
    const dob = new Date(dobString);
    if (isNaN(dob.getTime())) return "-";
    const diff = Date.now() - dob.getTime();
    const ageDate = new Date(diff);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-4xl shadow-2xl border border-border-cream dark:border-dark-border overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-border-cream dark:border-dark-border bg-primary-cream/20 dark:bg-dark-bg/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800 dark:text-dark-text font-sans">
                {isBn ? "সদস্যের বিস্তারিত তথ্য ও খতিয়ান" : "Member Profile & Statement"}
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">
                {isBn ? "সদস্য আইডি" : "Member ID"}: {beneficiary.id}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {onPrintCard && (
              <button
                onClick={() => onPrintCard(beneficiary)}
                className="py-1.5 px-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                title={isBn ? "সদস্য কার্ড প্রিন্ট করুন" : "Print Member Card"}
              >
                <Printer size={13} />
                <span className="hidden sm:inline">{isBn ? "কার্ড প্রিন্ট" : "Print Card"}</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-primary-cream/40 dark:hover:bg-dark-bg text-primary-text/60 dark:text-dark-text/60 rounded-full transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Body - Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Grid Layout - Profile Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Column 1: Portrait & Core Identity */}
            <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/60 rounded-xl p-5 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-24 h-24 border border-slate-200 dark:border-slate-700 rounded-full overflow-hidden shrink-0 bg-slate-100 flex items-center justify-center shadow-inner relative">
                {beneficiary.photo ? (
                  <img src={beneficiary.photo} alt={beneficiary.name} className="w-full h-full object-cover" />
                ) : (
                  <Users size={40} className="text-slate-400" />
                )}
                <span className={`absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-dark-card ${beneficiary.status === "active" ? "bg-emerald-500" : "bg-slate-400"}`} />
              </div>

              <div>
                <h3 className="font-extrabold text-base text-slate-800 dark:text-dark-text">{beneficiary.name}</h3>
                <p className="text-xs text-slate-400 font-medium">
                  {beneficiary.occupation || (isBn ? "পেশা উল্লিখিত নেই" : "Occupation not specified")}
                </p>
                <span className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${beneficiary.status === "active" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400" : "bg-slate-100 text-slate-500"}`}>
                  {isBn ? (beneficiary.status === "active" ? "সক্রিয়" : "নিষ্ক্রিয়") : beneficiary.status}
                </span>
              </div>

              {/* QR and Barcode representations */}
              <div className="pt-2 w-full flex flex-col items-center gap-2 border-t border-slate-100 dark:border-slate-800/80">
                {beneficiary.qrCode && (
                  <div className="p-1 bg-white border border-slate-200 rounded-lg">
                    <img src={beneficiary.qrCode} alt="QR" className="w-16 h-16 object-contain" />
                  </div>
                )}
                <p className="text-[10px] font-mono text-slate-400">
                  {beneficiary.id}
                </p>
              </div>
            </div>

            {/* Column 2 & 3: Quick Financial Health Metrics */}
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              
              {/* Card 1: Savings Balance */}
              <div className="bg-emerald-50/40 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-950/30 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    {isBn ? "মোট সঞ্চয় ব্যালেন্স" : "Savings Balance"}
                  </span>
                  <div className="p-1.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg">
                    <PiggyBank size={14} />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xl font-black text-emerald-700 dark:text-emerald-400 font-sans">
                    {settings.currency} {currentSavingsBalance.toLocaleString()}
                  </p>
                  <p className="text-[9px] text-slate-400 mt-1">
                    {isBn ? `জমা: ${totalSavingsDeposit} | উত্তোলন: ${totalSavingsWithdraw}` : `Deposit: ${totalSavingsDeposit} | Withdraw: ${totalSavingsWithdraw}`}
                  </p>
                </div>
              </div>

              {/* Card 2: Total Outstanding Loan */}
              <div className="bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100/50 dark:border-amber-950/30 rounded-xl p-4 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                    {isBn ? "মোট বকেয়া ঋণ" : "Outstanding Loan"}
                  </span>
                  <div className="p-1.5 bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 rounded-lg">
                    <TrendingUp size={14} />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xl font-black text-amber-700 dark:text-amber-400 font-sans">
                    {settings.currency} {outstandingAmount.toLocaleString()}
                  </p>
                  <p className="text-[9px] text-slate-400 mt-1">
                    {isBn ? `সক্রিয় ঋণ: ${memberLoans.filter((l) => l.status === "running" || l.status === "overdue").length} টি` : `Active Loans: ${memberLoans.filter((l) => l.status === "running" || l.status === "overdue").length}`}
                  </p>
                </div>
              </div>

              {/* Card 3: Historical Debt Paid */}
              <div className="bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-950/30 rounded-xl p-4 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    {isBn ? "মোট কিস্তি পরিশোধ" : "Total Repaid"}
                  </span>
                  <div className="p-1.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg">
                    <Landmark size={14} />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xl font-black text-indigo-700 dark:text-indigo-400 font-sans">
                    {settings.currency} {totalCollectedAmount.toLocaleString()}
                  </p>
                  <p className="text-[9px] text-slate-400 mt-1">
                    {isBn ? `মোট ঋণ: ${totalLoansCount} টি (${totalLoansAmount})` : `Total Loans: ${totalLoansCount} (${totalLoansAmount})`}
                  </p>
                </div>
              </div>

            </div>

          </div>

          {/* Navigation Tabs for details subsections */}
          <div className="flex border-b border-border-cream dark:border-dark-border gap-2 overflow-x-auto">
            <button
              onClick={() => setActiveTab("profile")}
              className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap select-none ${activeTab === "profile" ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-600"}`}
            >
              {isBn ? "ব্যক্তিগত তথ্য" : "Personal Info"}
            </button>
            <button
              onClick={() => setActiveTab("loans")}
              className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap select-none ${activeTab === "loans" ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-600"}`}
            >
              {isBn ? `ঋণের বিবরণ (${memberLoans.length})` : `Loan Records (${memberLoans.length})`}
            </button>
            <button
              onClick={() => setActiveTab("savings")}
              className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap select-none ${activeTab === "savings" ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-600"}`}
            >
              {isBn ? `সঞ্চয় খতিয়ান (${memberSavings.length})` : `Savings Ledger (${memberSavings.length})`}
            </button>
            <button
              onClick={() => setActiveTab("collections")}
              className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap select-none ${activeTab === "collections" ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400" : "border-transparent text-slate-400 hover:text-slate-600"}`}
            >
              {isBn ? `কিস্তি আদায় (${memberCollections.length})` : `Installment Payments (${memberCollections.length})`}
            </button>
          </div>

          {/* Subsections Panels */}
          <div className="space-y-4">
            
            {/* PANEL 1: Profile Details */}
            {activeTab === "profile" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 bg-slate-50/30 dark:bg-slate-900/40 p-5 rounded-xl border border-slate-100 dark:border-slate-800/60">
                
                {/* Section A: Family & Personal background */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <Heart size={12} />
                    {isBn ? "পারিবারিক ও ব্যক্তিগত তথ্য" : "Personal & Family Info"}
                  </h4>
                  
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <p className="text-slate-400">{isBn ? "পিতা/স্বামীর নাম:" : "Father/Husband:"}</p>
                    <p className="col-span-2 font-bold text-slate-700 dark:text-dark-text">{beneficiary.fatherHusbandName || "-"}</p>
                    
                    <p className="text-slate-400">{isBn ? "মাতার নাম:" : "Mother's Name:"}</p>
                    <p className="col-span-2 font-bold text-slate-700 dark:text-dark-text">{beneficiary.motherName || "-"}</p>
                    
                    <p className="text-slate-400">{isBn ? "লিঙ্গ:" : "Gender:"}</p>
                    <p className="col-span-2 font-bold text-slate-700 dark:text-dark-text">{beneficiary.gender || "-"}</p>

                    <p className="text-slate-400">{isBn ? "জন্ম তারিখ:" : "Date of Birth:"}</p>
                    <p className="col-span-2 font-bold font-mono text-slate-700 dark:text-dark-text">
                      {beneficiary.dob || "-"} {beneficiary.dob ? `(${calculateAge(beneficiary.dob)} ${isBn ? "বছর" : "years"})` : ""}
                    </p>

                    <p className="text-slate-400">{isBn ? "বৈবাহিক অবস্থা:" : "Marital Status:"}</p>
                    <p className="col-span-2 font-bold text-slate-700 dark:text-dark-text">{beneficiary.maritalStatus || "-"}</p>

                    <p className="text-slate-400">{isBn ? "পরিবারের সদস্য:" : "Family Members:"}</p>
                    <p className="col-span-2 font-bold text-slate-700 dark:text-dark-text">{beneficiary.familyMembers || "0"} {isBn ? "জন" : ""}</p>
                  </div>
                </div>

                {/* Section B: Contact & Identification */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <Shield size={12} />
                    {isBn ? "যোগাযোগ ও পরিচয়পত্র" : "Contact & Identification"}
                  </h4>
                  
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <p className="text-slate-400">{isBn ? "মোবাইল নম্বর:" : "Mobile No:"}</p>
                    <p className="col-span-2 font-bold font-mono text-slate-700 dark:text-dark-text flex items-center gap-1">
                      <Phone size={10} className="text-slate-400" />
                      {beneficiary.mobile || "-"}
                    </p>

                    <p className="text-slate-400">{isBn ? "বিকল্প মোবাইল:" : "Alt Mobile:"}</p>
                    <p className="col-span-2 font-bold font-mono text-slate-700 dark:text-dark-text">{beneficiary.altMobile || "-"}</p>

                    <p className="text-slate-400">{isBn ? "জাতীয় পরিচয়পত্র:" : "National ID (NID):"}</p>
                    <p className="col-span-2 font-bold font-mono text-slate-700 dark:text-dark-text">{beneficiary.nid || "-"}</p>

                    <p className="text-slate-400">{isBn ? "জন্ম নিবন্ধন নং:" : "Birth Reg No:"}</p>
                    <p className="col-span-2 font-bold font-mono text-slate-700 dark:text-dark-text">{beneficiary.birthCertificate || "-"}</p>

                    <p className="text-slate-400">{isBn ? "ভর্তির তারিখ:" : "Joining Date:"}</p>
                    <p className="col-span-2 font-bold font-mono text-slate-700 dark:text-dark-text flex items-center gap-1">
                      <Calendar size={10} className="text-slate-400" />
                      {beneficiary.joiningDate || "-"}
                    </p>
                  </div>
                </div>

                {/* Section C: Address Details */}
                <div className="space-y-3 md:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                  <h4 className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <MapPin size={12} />
                    {isBn ? "ঠিকানা তথ্য" : "Address Info"}
                  </h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <p className="text-slate-400">{isBn ? "গ্রাম / পাড়া:" : "Village:"}</p>
                      <p className="font-bold text-slate-700 dark:text-dark-text mt-0.5">{beneficiary.village || "-"}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">{isBn ? "ইউনিয়ন / ওয়ার্ড:" : "Union/Ward:"}</p>
                      <p className="font-bold text-slate-700 dark:text-dark-text mt-0.5">{beneficiary.union || "-"}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">{isBn ? "উপজেলা:" : "Upazila:"}</p>
                      <p className="font-bold text-slate-700 dark:text-dark-text mt-0.5">{beneficiary.upazila || "-"}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">{isBn ? "জেলা:" : "District:"}</p>
                      <p className="font-bold text-slate-700 dark:text-dark-text mt-0.5">{beneficiary.district || "-"}</p>
                    </div>
                  </div>
                </div>

                {/* Section D: Education & Income background */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <Award size={12} />
                    {isBn ? "শিক্ষা ও আর্থিক তথ্য" : "Education & Economic Background"}
                  </h4>
                  
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <p className="text-slate-400">{isBn ? "শিক্ষাগত যোগ্যতা:" : "Education:"}</p>
                    <p className="col-span-2 font-bold text-slate-700 dark:text-dark-text">{beneficiary.education || "-"}</p>

                    <p className="text-slate-400">{isBn ? "মাসিক আয়:" : "Monthly Income:"}</p>
                    <p className="col-span-2 font-bold text-slate-700 dark:text-dark-text">
                      {settings.currency} {(beneficiary.monthlyIncome || 0).toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Section E: Remarks */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <Briefcase size={12} />
                    {isBn ? "অন্যান্য মন্তব্য" : "Remarks"}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic bg-white dark:bg-dark-card p-3 rounded-lg border border-slate-100 dark:border-slate-800/80 min-h-[50px]">
                    {beneficiary.remarks || (isBn ? "কোনো মন্তব্য নেই।" : "No remarks noted.")}
                  </p>
                </div>

              </div>
            )}

            {/* PANEL 2: Loan Records */}
            {activeTab === "loans" && (
              <div className="overflow-x-auto text-xs font-sans border border-slate-100 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 px-4 font-bold">LOAN ID</th>
                      <th className="py-2.5 px-4 font-bold">{isBn ? "ঋণের ধরণ" : "Type"}</th>
                      <th className="py-2.5 px-4 font-bold text-right">{isBn ? "ঋণ ও সেবামূল্য" : "Principal & Chg"}</th>
                      <th className="py-2.5 px-4 font-bold text-center">{isBn ? "কিস্তি বিবরণ" : "Installment"}</th>
                      <th className="py-2.5 px-4 font-bold text-right">{isBn ? "পরিশোধিত কিস্তি" : "Paid"}</th>
                      <th className="py-2.5 px-4 font-bold text-right">{isBn ? "অবশিষ্ট বকেয়া" : "Due Amount"}</th>
                      <th className="py-2.5 px-4 font-bold text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/40">
                    {memberLoans.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-400 italic">
                          {isBn ? "এই সদস্যের নামে কোনো ঋণ মঞ্জুর করা হয়নি।" : "No loans registered under this member."}
                        </td>
                      </tr>
                    ) : (
                      memberLoans.map((l) => (
                        <tr key={l.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-950/20">
                          <td className="py-2.5 px-4 font-mono font-bold text-slate-500">{l.id}</td>
                          <td className="py-2.5 px-4 font-extrabold">{l.loanType}</td>
                          <td className="py-2.5 px-4 text-right font-bold">
                            <p>{settings.currency}{l.loanAmount.toLocaleString()}</p>
                            <p className="text-[9px] text-slate-400 font-normal">S.C: {l.serviceCharge}% | Int: {l.interestRate}%</p>
                          </td>
                          <td className="py-2.5 px-4 text-center">
                            <p className="capitalize font-bold">{isBn ? (l.installmentType === "weekly" ? "সাপ্তাহিক" : "মাসিক") : l.installmentType}</p>
                            <p className="text-[10px] text-slate-400 font-mono font-bold">{settings.currency}{l.installmentAmount}/inst</p>
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <span className="font-bold text-indigo-600 dark:text-indigo-400">{l.paidInstallments}</span>
                            <span className="text-slate-400"> / {l.totalInstallments}</span>
                          </td>
                          <td className="py-2.5 px-4 text-right font-black text-slate-800 dark:text-slate-200">
                            {settings.currency}{l.dueAmount.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${l.status === "paid" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400" : l.status === "overdue" ? "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400" : "bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400"}`}>
                              {isBn ? (l.status === "paid" ? "পরিশোধিত" : l.status === "overdue" ? "বকেয়া অতিক্রান্ত" : "চলমান") : l.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* PANEL 3: Savings Ledger */}
            {activeTab === "savings" && (
              <div className="overflow-x-auto text-xs font-sans border border-slate-100 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 px-4 font-bold">TXN ID</th>
                      <th className="py-2.5 px-4 font-bold">{isBn ? "তারিখ" : "Date"}</th>
                      <th className="py-2.5 px-4 font-bold">{isBn ? "লেনদেনের বিবরণ" : "Transaction Type"}</th>
                      <th className="py-2.5 px-4 font-bold text-right">{isBn ? "আদায় (আমানত)" : "Deposit"}</th>
                      <th className="py-2.5 px-4 font-bold text-right">{isBn ? "উত্তোলন" : "Withdrawal"}</th>
                      <th className="py-2.5 px-4 font-bold text-right">{isBn ? "জের (ব্যালেন্স)" : "Cumulative Balance"}</th>
                      <th className="py-2.5 px-4 font-bold">{isBn ? "মন্তব্য" : "Remarks"}</th>
                      {(onEditSavings || onPrintSavings) && (
                        <th className="py-2.5 px-4 font-bold text-right">{isBn ? "পদক্ষেপ" : "Actions"}</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/40">
                    {memberSavings.length === 0 ? (
                      <tr>
                        <td colSpan={(onEditSavings || onPrintSavings) ? 8 : 7} className="py-10 text-center text-slate-400 italic">
                          {isBn ? "সদস্যের সঞ্চয় হিসেবে কোনো লেনদেন নেই।" : "No savings transactions recorded for this member."}
                        </td>
                      </tr>
                    ) : (
                      memberSavings.map((s, idx) => {
                        // calculate cumulative balance up to this index
                        const prevSavings = memberSavings.slice(0, idx + 1);
                        const cumulative = prevSavings.reduce((bal, x) => {
                          return bal + (x.type === "deposit" ? x.amount : -x.amount);
                        }, 0);

                        return (
                          <tr key={s.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-950/20">
                            <td className="py-2.5 px-4 font-mono font-bold text-slate-400">{s.id}</td>
                            <td className="py-2.5 px-4 font-mono">{s.date}</td>
                            <td className="py-2.5 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${s.type === "deposit" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400" : "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400"}`}>
                                {isBn ? (s.type === "deposit" ? "সঞ্চয় জমা" : "সঞ্চয় উত্তোলন") : s.type}
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                              {s.type === "deposit" ? `${settings.currency}${s.amount.toLocaleString()}` : "-"}
                            </td>
                            <td className="py-2.5 px-4 text-right font-bold text-rose-600 dark:text-rose-400">
                              {s.type === "withdraw" ? `${settings.currency}${s.amount.toLocaleString()}` : "-"}
                            </td>
                            <td className="py-2.5 px-4 text-right font-black font-sans text-slate-700 dark:text-dark-text">
                              {settings.currency}{cumulative.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-4 text-slate-400 italic">{s.remarks || "-"}</td>
                            {(onEditSavings || onPrintSavings) && (
                              <td className="py-2.5 px-4 text-right">
                                <div className="flex justify-end items-center gap-1.5">
                                  {onEditSavings && (
                                    <button
                                      onClick={() => onEditSavings(s)}
                                      className="p-1 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-slate-700 rounded transition-colors cursor-pointer"
                                      title="Edit savings"
                                    >
                                      <Edit size={11} />
                                    </button>
                                  )}
                                  {onPrintSavings && (
                                    <button
                                      onClick={() => onPrintSavings(s)}
                                      className="p-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded transition-colors cursor-pointer"
                                      title="Print receipt"
                                    >
                                      <Printer size={11} />
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* PANEL 4: Collections */}
            {activeTab === "collections" && (
              <div className="overflow-x-auto text-xs font-sans border border-slate-100 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 px-4 font-bold">RECEIPT</th>
                      <th className="py-2.5 px-4 font-bold">{isBn ? "ঋণ আইডি" : "Loan ID"}</th>
                      <th className="py-2.5 px-4 font-bold">{isBn ? "তারিখ" : "Date"}</th>
                      <th className="py-2.5 px-4 font-bold text-center">{isBn ? "কিস্তি নং" : "Inst No."}</th>
                      <th className="py-2.5 px-4 font-bold text-right">{isBn ? "আদায়কৃত কিস্তি" : "Amount Paid"}</th>
                      <th className="py-2.5 px-4 font-bold text-right">{isBn ? "জরিমানা" : "Penalty"}</th>
                      <th className="py-2.5 px-4 font-bold">{isBn ? "মন্তব্য" : "Remarks"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/40">
                    {memberCollections.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-400 italic">
                          {isBn ? "কোনো ঋণ কিস্তি আদায় পরিশোধ করা হয়নি।" : "No installment collection transactions recorded."}
                        </td>
                      </tr>
                    ) : (
                      memberCollections.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-950/20">
                          <td className="py-2.5 px-4 font-mono font-bold text-slate-800 dark:text-slate-300">
                            {c.receiptNo || c.id}
                          </td>
                          <td className="py-2.5 px-4 font-mono font-bold text-slate-500">{c.loanId}</td>
                          <td className="py-2.5 px-4 font-mono">{c.date}</td>
                          <td className="py-2.5 px-4 text-center font-bold font-mono">#{c.installmentNo}</td>
                          <td className="py-2.5 px-4 text-right font-bold text-indigo-600 dark:text-indigo-400">
                            {settings.currency}{c.amountPaid.toLocaleString()}
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold text-amber-600 dark:text-amber-400">
                            {c.penaltyAmount > 0 ? `${settings.currency}${c.penaltyAmount}` : "-"}
                          </td>
                          <td className="py-2.5 px-4 text-slate-400 italic">{c.remarks || "-"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

          </div>

        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-border-cream dark:border-dark-border bg-slate-50 dark:bg-dark-bg/30">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer select-none"
          >
            {isBn ? "বন্ধ করুন" : "Close Window"}
          </button>
        </div>

      </div>
    </div>
  );
}
