import React, { useState } from "react";
import { FileText, Printer, Download, MapPin, Calendar, Filter } from "lucide-react";
import { Beneficiary, Loan, Savings, Collection, Expense, Settings } from "../types";

interface ReportsViewProps {
  beneficiaries: Beneficiary[];
  loans: Loan[];
  savings: Savings[];
  collections: Collection[];
  expenses: Expense[];
  settings: Settings;
  lang: "bn" | "en";
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  beneficiaries,
  loans,
  savings,
  collections,
  expenses,
  settings,
  lang
}) => {
  const isBn = lang === "bn";
  const [reportType, setReportType] = useState<"beneficiary" | "loan" | "savings" | "collection" | "defaulter">("beneficiary");

  // Geographic Filter state
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedUnion, setSelectedUnion] = useState("");
  const [timeframe, setTimeframe] = useState<"all" | "monthly" | "yearly">("all");

  // Extract unique Districts/Unions for dropdown list
  const uniqueDistricts = Array.from(new Set(beneficiaries.map((b) => b.district).filter(Boolean)));
  const uniqueUnions = Array.from(new Set(beneficiaries.map((b) => b.union).filter(Boolean)));

  // 1. FILTER BENEFICIARY REPORT
  const getFilteredBeneficiaries = () => {
    return beneficiaries.filter((b) => {
      const matchDistrict = !selectedDistrict || b.district === selectedDistrict;
      const matchUnion = !selectedUnion || b.union === selectedUnion;
      return matchDistrict && matchUnion;
    });
  };

  // 2. FILTER LOAN REPORT
  const getFilteredLoans = () => {
    return loans.filter((l) => {
      const b = beneficiaries.find((x) => x.id === l.beneficiaryId);
      if (!b) return false;
      const matchDistrict = !selectedDistrict || b.district === selectedDistrict;
      const matchUnion = !selectedUnion || b.union === selectedUnion;
      return matchDistrict && matchUnion;
    });
  };

  // 3. FILTER DEFAULTER (OVERDUE LOAN) REPORT
  const getFilteredDefaulters = () => {
    return loans.filter((l) => {
      if (l.status !== "overdue") return false;
      const b = beneficiaries.find((x) => x.id === l.beneficiaryId);
      if (!b) return false;
      const matchDistrict = !selectedDistrict || b.district === selectedDistrict;
      const matchUnion = !selectedUnion || b.union === selectedUnion;
      return matchDistrict && matchUnion;
    });
  };

  // CSV Exporter (Instant offline CSV download, safe and zero-dependency)
  const exportToCSV = (title: string, headers: string[], rows: any[][]) => {
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${title.replace(/\s+/g, "_")}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const triggerExport = () => {
    if (reportType === "beneficiary") {
      const data = getFilteredBeneficiaries();
      exportToCSV(
        "Beneficiary",
        ["ID", "Name", "Mobile", "NID", "Gender", "Village", "Union", "District", "Income", "Status"],
        data.map((b) => [b.id, b.name, b.mobile, b.nid, b.gender, b.village, b.union, b.district, b.monthlyIncome, b.status])
      );
    } else if (reportType === "loan") {
      const data = getFilteredLoans();
      exportToCSV(
        "IGA_Loans",
        ["Loan ID", "Beneficiary ID", "Sector", "Principal", "Interest %", "Status", "Remaining Inst."],
        data.map((l) => [l.id, l.beneficiaryId, l.loanType, l.loanAmount, l.interestRate, l.status, l.remainingInstallments])
      );
    } else if (reportType === "defaulter") {
      const data = getFilteredDefaulters();
      exportToCSV(
        "Overdue_Defaulters",
        ["Loan ID", "Beneficiary ID", "Principal", "Outstanding Due"],
        data.map((l) => [l.id, l.beneficiaryId, l.loanAmount, l.dueAmount])
      );
    } else if (reportType === "savings") {
      exportToCSV(
        "Savings_Statement",
        ["ID", "Beneficiary ID", "Date", "Type", "Amount", "Balance"],
        savings.map((s) => [s.id, s.beneficiaryId, s.date, s.type, s.amount, s.currentBalance])
      );
    } else if (reportType === "collection") {
      exportToCSV(
        "Collections_Repayments",
        ["Receipt ID", "Loan ID", "Date", "Principal Paid", "Penalty"],
        collections.map((c) => [c.receiptNo, c.loanId, c.date, c.amountPaid, c.penaltyAmount])
      );
    }
  };

  return (
    <div className="space-y-6 font-sans text-primary-text dark:text-dark-text print:p-0">
      
      {/* Configuration filters bar */}
      <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-5 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-4 print:hidden">
        
        {/* Report Category */}
        <div className="flex flex-col gap-1.5 text-xs">
          <label className="font-bold text-accent-clay uppercase tracking-wider text-[10px]">
            {isBn ? "প্রতিবেদনের ধরন" : "Report Category"}
          </label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as any)}
            className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold cursor-pointer"
          >
            <option value="beneficiary">{isBn ? "১. সুবিধাভোগী প্রতিবেদন" : "1. Beneficiary Report"}</option>
            <option value="loan">{isBn ? "২. আইজিএ ঋণ অনুমোদন" : "2. IGA Loan Report"}</option>
            <option value="savings">{isBn ? "৩. সঞ্চয় আমানত হিসাব" : "3. Savings Account Report"}</option>
            <option value="collection">{isBn ? "৪. ঋণ কিস্তি আদায় লগ" : "4. Collection Repayment Log"}</option>
            <option value="defaulter">{isBn ? "৫. ঋণ খেলাপি সতর্কতা" : "5. Overdue / Defaulter Warning"}</option>
          </select>
        </div>

        {/* District Filter */}
        <div className="flex flex-col gap-1.5 text-xs">
          <label className="font-bold text-accent-clay uppercase tracking-wider text-[10px]">
            {isBn ? "জেলা ভিত্তিক" : "District Area"}
          </label>
          <div className="relative">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold cursor-pointer"
            >
              <option value="">{isBn ? "সব জেলা" : "All Districts"}</option>
              {uniqueDistricts.map((d, i) => (
                <option key={i} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Union Filter */}
        <div className="flex flex-col gap-1.5 text-xs">
          <label className="font-bold text-accent-clay uppercase tracking-wider text-[10px]">
            {isBn ? "ইউনিয়ন ভিত্তিক" : "Union / Ward"}
          </label>
          <select
            value={selectedUnion}
            onChange={(e) => setSelectedUnion(e.target.value)}
            className="px-3 py-2 border border-border-cream dark:border-dark-border rounded-lg dark:bg-dark-bg text-primary-text dark:text-dark-text font-bold cursor-pointer"
          >
            <option value="">{isBn ? "সব ইউনিয়ন" : "All Unions"}</option>
            {uniqueUnions.map((u, i) => (
              <option key={i} value={u}>{u}</option>
            ))}
          </select>
        </div>

        {/* Export triggers */}
        <div className="flex items-end gap-2">
          <button
            onClick={triggerExport}
            className="flex-1 py-2 bg-sage-accent hover:bg-sage-accent/90 text-white rounded-lg text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-colors uppercase tracking-wider select-none cursor-pointer"
          >
            <Download size={13} />
            {isBn ? "এক্সেল সিএসভি" : "Export CSV"}
          </button>
          
          <button
            onClick={() => window.print()}
            className="p-2 bg-accent-clay hover:bg-accent-clay/90 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-colors uppercase select-none cursor-pointer"
            title="Print Report"
          >
            <Printer size={15} />
          </button>
        </div>

      </div>

      {/* Printable Report Sheets Sheet Layout */}
      <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-8 shadow-xs font-sans print:border-none print:p-0">
        
        {/* Report Header for Prints */}
        <div className="text-center border-b-2 border-border-cream dark:border-dark-border pb-5 mb-6">
          <h2 className="text-lg font-extrabold text-sage-accent dark:text-dark-text uppercase tracking-tight">
            {settings.organizationName}
          </h2>
          <p className="text-[11px] text-primary-text/60 dark:text-dark-text/60 mt-1 font-bold">{settings.address}</p>
          <div className="flex items-center justify-center gap-3 text-[10.5px] font-bold text-accent-clay uppercase tracking-wider mt-3">
            <FileText size={14} />
            <span>
              {reportType === "beneficiary" && (isBn ? "অফিসিয়াল সুবিধাভোগী রেজিস্টার" : "Official NGO Beneficiary Ledger")}
              {reportType === "loan" && (isBn ? "আইজিএ ঋণ মঞ্জুরি ও পরিশোধ লগ" : "IGA Microfinance Active Loan Ledger")}
              {reportType === "savings" && (isBn ? "সদস্য সঞ্চয় জমা ও বিবরণী" : "Member Savings Deposit Statements Ledger")}
              {reportType === "collection" && (isBn ? "ঋণ কিস্তি আদায় বিবরণী" : "Loan Repayments Collection Records Ledger")}
              {reportType === "defaulter" && (isBn ? "ঋণ খেলাপি ও বিলম্ব অনাদায়ী সতর্কবার্তা" : "Overdue Defaulters Warning Report")}
            </span>
          </div>
          <div className="text-[9px] text-primary-text/40 dark:text-dark-text/40 mt-1 flex justify-center gap-4 font-mono font-bold">
            <span>District: {selectedDistrict || "All Areas"}</span>
            <span>Union: {selectedUnion || "All Unions"}</span>
          </div>
        </div>

        {/* 1. BENEFICIARY TABLE */}
        {reportType === "beneficiary" && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-border-cream dark:border-dark-border text-primary-text/50 dark:text-dark-text/50">
                  <th className="py-2 font-bold uppercase">ID</th>
                  <th className="py-2 font-bold">{isBn ? "নাম" : "Full Name"}</th>
                  <th className="py-2 font-bold">{isBn ? "মোবাইল" : "Mobile"}</th>
                  <th className="py-2 font-bold">{isBn ? "এনআইডি" : "NID / Identity"}</th>
                  <th className="py-2 font-bold">{isBn ? "গ্রাম / ঠিকানা" : "Village Address"}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "যোগদানের তারিখ" : "Joined Date"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-dark-border/40">
                {getFilteredBeneficiaries().map((b) => (
                  <tr key={b.id} className="hover:bg-primary-cream/30 dark:hover:bg-dark-bg/30">
                    <td className="py-2.5 font-mono font-bold text-primary-text/40">{b.id}</td>
                    <td className="py-2.5 font-bold text-primary-text dark:text-dark-text">{b.name}</td>
                    <td className="py-2.5 font-mono font-bold">{b.mobile}</td>
                    <td className="py-2.5 font-mono text-primary-text/50">{b.nid || b.birthCertificate || "-"}</td>
                    <td className="py-2.5 text-primary-text/60 dark:text-dark-text/60 font-semibold">{b.village}, {b.union}, {b.district}</td>
                    <td className="py-2.5 text-right font-mono text-primary-text/40">{b.joiningDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. LOAN TABLE */}
        {reportType === "loan" && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-border-cream dark:border-dark-border text-primary-text/50 dark:text-dark-text/50">
                  <th className="py-2 font-bold uppercase">Loan ID</th>
                  <th className="py-2 font-bold">Member</th>
                  <th className="py-2 font-bold">{isBn ? "ঋণ খাত" : "IGA Sector"}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "আসল টাকা" : "Principal Amount"}</th>
                  <th className="py-2 font-bold text-center">{isBn ? "হার (%)" : "Interest %"}</th>
                  <th className="py-2 font-bold text-center">{isBn ? "পরিশোধ কিস্তি" : "Paid Count"}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "অবস্থা" : "Repayment Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-dark-border/40">
                {getFilteredLoans().map((l) => {
                  const b = beneficiaries.find((x) => x.id === l.beneficiaryId);
                  return (
                    <tr key={l.id} className="hover:bg-primary-cream/30 dark:hover:bg-dark-bg/30">
                      <td className="py-2.5 font-mono font-bold text-primary-text/40">{l.id}</td>
                      <td className="py-2.5 font-bold text-primary-text dark:text-dark-text">{b?.name} <span className="text-[10px] text-accent-clay font-mono block">ID: {l.beneficiaryId}</span></td>
                      <td className="py-2.5 text-primary-text/60 dark:text-dark-text/60 font-semibold">{l.loanType}</td>
                      <td className="py-2.5 text-right font-mono font-bold text-sage-accent">{settings.currency}{l.loanAmount.toLocaleString()}</td>
                      <td className="py-2.5 text-center font-mono font-bold">{l.interestRate}%</td>
                      <td className="py-2.5 text-center font-bold">{l.paidInstallments} / {l.totalInstallments}</td>
                      <td className="py-2.5 text-right font-bold uppercase text-[10px]">
                        <span className={l.status === "paid" ? "text-sage-accent" : l.status === "overdue" ? "text-accent-clay" : "text-amber-600"}>
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. SAVINGS TABLE */}
        {reportType === "savings" && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-border-cream dark:border-dark-border text-primary-text/50 dark:text-dark-text/50">
                  <th className="py-2 font-bold uppercase">SAV-ID</th>
                  <th className="py-2 font-bold">Member</th>
                  <th className="py-2 font-bold">{isBn ? "তারিখ" : "Trx Date"}</th>
                  <th className="py-2 font-bold">{isBn ? "লেনদেনের ধরন" : "Type"}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "পরিমাণ" : "Trx Amount"}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "সঞ্চয় ব্যালেন্স" : "Aggregate Balance"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-dark-border/40">
                {savings.map((s) => {
                  const b = beneficiaries.find((x) => x.id === s.beneficiaryId);
                  return (
                    <tr key={s.id} className="hover:bg-primary-cream/30 dark:hover:bg-dark-bg/30">
                      <td className="py-2.5 font-mono font-bold text-primary-text/40">{s.id}</td>
                      <td className="py-2.5 font-bold text-primary-text dark:text-dark-text">{b?.name} <span className="text-[10px] text-accent-clay block font-mono">ID: {s.beneficiaryId}</span></td>
                      <td className="py-2.5 font-mono text-primary-text/40">{s.date}</td>
                      <td className="py-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${s.type === "deposit" ? "bg-sage-accent/10 text-sage-accent" : "bg-accent-clay/10 text-accent-clay"}`}>
                          {s.type}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{s.amount.toLocaleString()}</td>
                      <td className="py-2.5 text-right font-mono font-extrabold text-sage-accent">{settings.currency}{s.currentBalance.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. COLLECTION LOGS */}
        {reportType === "collection" && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-border-cream dark:border-dark-border text-primary-text/50 dark:text-dark-text/50">
                  <th className="py-2 font-bold uppercase">Receipt ID</th>
                  <th className="py-2 font-bold">Member</th>
                  <th className="py-2 font-bold">Loan Ref</th>
                  <th className="py-2 font-bold">{isBn ? "তারিখ" : "Recv Date"}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "কিস্তি নং" : "Inst No."}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "আদায়কৃত আসল" : "Amount Paid"}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "বিলম্ব জরিমানা" : "Penalty"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-dark-border/40">
                {collections.map((c) => {
                  const b = beneficiaries.find((x) => x.id === c.beneficiaryId);
                  return (
                    <tr key={c.id} className="hover:bg-primary-cream/30 dark:hover:bg-dark-bg/30">
                      <td className="py-2.5 font-mono font-bold text-primary-text/40">{c.receiptNo}</td>
                      <td className="py-2.5 font-bold text-primary-text dark:text-dark-text">{b?.name}</td>
                      <td className="py-2.5 font-mono text-primary-text/50">{c.loanId}</td>
                      <td className="py-2.5 font-mono text-primary-text/40">{c.date}</td>
                      <td className="py-2.5 text-right font-bold">{c.installmentNo}</td>
                      <td className="py-2.5 text-right font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{c.amountPaid.toLocaleString()}</td>
                      <td className="py-2.5 text-right font-mono text-accent-clay font-bold">{c.penaltyAmount > 0 ? `${settings.currency}${c.penaltyAmount}` : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. DEFAULTER WARNING REPORT */}
        {reportType === "defaulter" && (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-border-cream dark:border-dark-border text-primary-text/50 dark:text-dark-text/50">
                  <th className="py-2 font-bold uppercase">Loan ID</th>
                  <th className="py-2 font-bold">Member Details</th>
                  <th className="py-2 font-bold">{isBn ? "মোবাইল" : "Contact Mobile"}</th>
                  <th className="py-2 font-bold text-right">{isBn ? "আসল ঋণ" : "Principal Approved"}</th>
                  <th className="py-2 font-bold text-center">{isBn ? "পরিশোধিত কিস্তি" : "Paid Inst."}</th>
                  <th className="py-2 font-bold text-right text-accent-clay">{isBn ? "অনাদায়ী অংক" : "Outstanding Due Balance"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-dark-border/40">
                {getFilteredDefaulters().length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-primary-text/50 dark:text-dark-text/50 font-extrabold uppercase tracking-wider">
                      {isBn ? "অভিনন্দন! কোন খেলাপি সদস্য নেই।" : "Congratulations! No overdue accounts."}
                    </td>
                  </tr>
                ) : (
                  getFilteredDefaulters().map((l) => {
                    const b = beneficiaries.find((x) => x.id === l.beneficiaryId);
                    return (
                      <tr key={l.id} className="hover:bg-primary-cream/30 dark:hover:bg-dark-bg/30">
                        <td className="py-2.5 font-mono font-bold text-accent-clay">{l.id}</td>
                        <td className="py-2.5 font-bold text-primary-text dark:text-dark-text">
                          <p>{b?.name}</p>
                          <p className="text-[10px] text-accent-clay uppercase font-mono tracking-tight font-bold">ID: {l.beneficiaryId}</p>
                        </td>
                        <td className="py-2.5 font-mono font-bold text-primary-text/60 dark:text-dark-text/60">{b?.mobile}</td>
                        <td className="py-2.5 text-right font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{l.loanAmount.toLocaleString()}</td>
                        <td className="py-2.5 text-center font-bold text-primary-text/60 dark:text-dark-text/60">{l.paidInstallments} / {l.totalInstallments}</td>
                        <td className="py-2.5 text-right font-mono font-extrabold text-accent-clay bg-accent-clay/5 px-2 rounded">
                          {settings.currency}{l.dueAmount.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Sign-offs for Print out */}
        <div className="hidden print:grid grid-cols-2 gap-12 text-center text-[11px] mt-24 pt-6 border-t border-border-cream dark:border-dark-border">
          <div>
            <div className="h-6"></div>
            <p className="border-t border-border-cream dark:border-dark-border pt-1.5 font-bold text-primary-text/60 dark:text-dark-text/60">Prepared By (Finance Officer)</p>
          </div>
          <div>
            <div className="h-6"></div>
            <p className="border-t border-border-cream dark:border-dark-border pt-1.5 font-bold text-primary-text/60 dark:text-dark-text/60">Authorized Signatory (Branch Director)</p>
          </div>
        </div>

      </div>

    </div>
  );
};
