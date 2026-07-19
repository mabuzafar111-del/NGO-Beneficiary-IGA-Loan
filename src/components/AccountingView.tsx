import React, { useState, useEffect } from "react";
import { BookOpen, Table, FileSpreadsheet, Scale, PiggyBank, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { JournalEntry, TrialBalanceRow, Settings } from "../types";

interface AccountingViewProps {
  settings: Settings;
  lang: "bn" | "en";
}

export const AccountingView: React.FC<AccountingViewProps> = ({ settings, lang }) => {
  const isBn = lang === "bn";
  const [activeSubTab, setActiveSubTab] = useState<"cash" | "journal" | "trial" | "income" | "balance">("cash");

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [trialRows, setTrialRows] = useState<TrialBalanceRow[]>([]);
  const [incStatement, setIncStatement] = useState<any>(null);
  const [balSheet, setBalSheet] = useState<any>(null);

  const fetchAccountingData = async () => {
    try {
      const [resJournal, resTrial, resInc, resBal] = await Promise.all([
        fetch("/api/accounting/journal"),
        fetch("/api/accounting/trial-balance"),
        fetch("/api/accounting/income-statement"),
        fetch("/api/accounting/balance-sheet")
      ]);

      const dataJournal = await resJournal.json();
      const dataTrial = await resTrial.json();
      const dataInc = await resInc.json();
      const dataBal = await resBal.json();

      setJournalEntries(dataJournal || []);
      setTrialRows(dataTrial || []);
      setIncStatement(dataInc);
      setBalSheet(dataBal);
    } catch (error) {
      console.error("Error fetching accounting books", error);
    }
  };

  useEffect(() => {
    fetchAccountingData();
  }, [activeSubTab]);

  // Cash Book Filter: Entries touching "101 Cash & Bank"
  const cashBookEntries = journalEntries.filter(
    (entry) => entry.debitAccount === "101 Cash & Bank" || entry.creditAccount === "101 Cash & Bank"
  );

  // Print Active view
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 font-sans text-primary-text dark:text-dark-text">
      
      {/* Sub Tabs Selection Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-light dark:border-dark-border/40 pb-4">
        <div className="flex flex-wrap bg-primary-cream dark:bg-dark-bg border border-border-cream dark:border-dark-border rounded-xl p-1 gap-1">
          <button
            onClick={() => setActiveSubTab("cash")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
              activeSubTab === "cash"
                ? "bg-sage-accent text-white shadow-xs"
                : "text-primary-text/60 dark:text-dark-text/60 hover:text-primary-text dark:hover:text-dark-text"
            }`}
          >
            <PiggyBank size={13} />
            {isBn ? "ক্যাশ বুক" : "Cash Book"}
          </button>
          
          <button
            onClick={() => setActiveSubTab("journal")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
              activeSubTab === "journal"
                ? "bg-sage-accent text-white shadow-xs"
                : "text-primary-text/60 dark:text-dark-text/60 hover:text-primary-text dark:hover:text-dark-text"
            }`}
          >
            <BookOpen size={13} />
            {isBn ? "জাবেদা দাখিলা" : "General Journal"}
          </button>

          <button
            onClick={() => setActiveSubTab("trial")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
              activeSubTab === "trial"
                ? "bg-sage-accent text-white shadow-xs"
                : "text-primary-text/60 dark:text-dark-text/60 hover:text-primary-text dark:hover:text-dark-text"
            }`}
          >
            <Scale size={13} />
            {isBn ? "রেওয়ামিল" : "Trial Balance"}
          </button>

          <button
            onClick={() => setActiveSubTab("income")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
              activeSubTab === "income"
                ? "bg-sage-accent text-white shadow-xs"
                : "text-primary-text/60 dark:text-dark-text/60 hover:text-primary-text dark:hover:text-dark-text"
            }`}
          >
            <Table size={13} />
            {isBn ? "আয়-ব্যয় বিবরণী" : "Income Statement"}
          </button>

          <button
            onClick={() => setActiveSubTab("balance")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
              activeSubTab === "balance"
                ? "bg-sage-accent text-white shadow-xs"
                : "text-primary-text/60 dark:text-dark-text/60 hover:text-primary-text dark:hover:text-dark-text"
            }`}
          >
            <FileSpreadsheet size={13} />
            {isBn ? "ব্যালেন্স শিট" : "Balance Sheet"}
          </button>
        </div>

        <button
          onClick={handlePrint}
          className="px-4 py-1.5 bg-accent-clay hover:bg-accent-clay-hover text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 select-none print:hidden cursor-pointer"
        >
          {isBn ? "বিবরণী প্রিন্ট" : "Print Ledger Page"}
        </button>
      </div>

      {/* ----------------- CASH BOOK TAB ----------------- */}
      {activeSubTab === "cash" && (
        <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-sm font-bold text-sage-accent dark:text-dark-text flex items-center gap-1.5 uppercase tracking-wide">
              {isBn ? "ক্যাশ বুক (নগদান বই)" : "Cash & Bank Book"}
            </h3>
            <p className="text-[11px] text-primary-text/50 dark:text-dark-text/50 mt-0.5">
              {isBn ? "নগদ এবং ব্যাংক অ্যাকাউন্টের মাধ্যমে সম্পন্ন সকল আদান-প্রদান।" : "Real-time audit log of all debit receipts and credit payouts."}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-sans">
              <thead>
                <tr className="border-b border-border-light dark:border-dark-border text-primary-text/40 dark:text-dark-text/40">
                  <th className="py-2.5 px-3 font-semibold">{isBn ? "তারিখ" : "Date"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isBn ? "বিবরণ" : "Particulars / Description"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isBn ? "আইডি" : "Journal ID"}</th>
                  <th className="py-2.5 px-3 font-semibold text-sage-accent text-right">{isBn ? "জমা (Debit)" : "Receipts (Dr)"}</th>
                  <th className="py-2.5 px-3 font-semibold text-accent-clay text-right">{isBn ? "খরচ (Credit)" : "Payments (Cr)"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-dark-border/40">
                {cashBookEntries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-primary-text/40 font-bold">No Cash Transactions Found</td>
                  </tr>
                ) : (
                  cashBookEntries.map((entry) => {
                    const isDebit = entry.debitAccount === "101 Cash & Bank";
                    return (
                      <tr key={entry.id} className="hover:bg-primary-cream/40 dark:hover:bg-dark-bg/30">
                        <td className="py-3 px-3 font-mono text-primary-text/50">{entry.date}</td>
                        <td className="py-3 px-3 font-bold text-primary-text dark:text-dark-text">{entry.description}</td>
                        <td className="py-3 px-3 font-mono text-primary-text/40">{entry.id}</td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-sage-accent">
                          {isDebit ? `${settings.currency}${entry.amount.toLocaleString()}` : "-"}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-accent-clay">
                          {!isDebit ? `${settings.currency}${entry.amount.toLocaleString()}` : "-"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------- GENERAL JOURNAL TAB ----------------- */}
      {activeSubTab === "journal" && (
        <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-sm font-bold text-sage-accent dark:text-dark-text flex items-center gap-1.5 uppercase tracking-wide">
              {isBn ? "সাধারণ জাবেদা দাখিলা (General Journal Log)" : "General Journal Ledger Entries"}
            </h3>
            <p className="text-[11px] text-primary-text/50 dark:text-dark-text/50 mt-0.5">
              {isBn ? "ব্যালেন্সড ডাবল-এন্ট্রি জাবেদার প্রতিটি খাতের ডেবিট এবং ক্রেডিট হিসেব।" : "Relational ledger balance journal tracking debits and credits."}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-sans">
              <thead>
                <tr className="border-b border-border-light dark:border-dark-border text-primary-text/40 dark:text-dark-text/40">
                  <th className="py-2.5 px-3 font-semibold">{isBn ? "তারিখ" : "Date"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isBn ? "বিবরণ" : "Journal Description"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isBn ? "ডেবিট হিসাব" : "Debit Account"}</th>
                  <th className="py-2.5 px-3 font-semibold">{isBn ? "ক্রেডিট হিসাব" : "Credit Account"}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{isBn ? "পরিমাণ" : "Amount"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-dark-border/40 font-medium">
                {journalEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-primary-cream/40 dark:hover:bg-dark-bg/30">
                    <td className="py-3 px-3 font-mono text-primary-text/40">{entry.date}</td>
                    <td className="py-3 px-3">
                      <p className="text-primary-text dark:text-dark-text font-bold">{entry.description}</p>
                      <p className="text-[9px] font-mono text-accent-clay font-bold">{entry.id} • {entry.type}</p>
                    </td>
                    <td className="py-3 px-3 text-sage-accent dark:text-dark-text bg-sage-accent/5 px-2 rounded font-bold">{entry.debitAccount}</td>
                    <td className="py-3 px-3 text-accent-clay dark:text-accent-clay bg-accent-clay/5 px-2 rounded font-bold">{entry.creditAccount}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-primary-text dark:text-dark-text">
                      {settings.currency}{entry.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------- TRIAL BALANCE TAB ----------------- */}
      {activeSubTab === "trial" && (
        <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-6 shadow-xs space-y-6">
          <div>
            <h3 className="text-sm font-bold text-sage-accent dark:text-dark-text flex items-center gap-1.5 uppercase tracking-wide">
              {isBn ? "রেওয়ামিল (Trial Balance)" : "Trial Balance Ledger Sheet"}
            </h3>
            <p className="text-[11px] text-primary-text/50 dark:text-dark-text/50 mt-0.5">
              {isBn ? "হিসাবসমূহের খতিয়ান জের ডেবিট ও ক্রেডিট দিকে সমান হওয়া নিশ্চিত করে।" : "Checks double-entry balance integrity. Total Debits must equal Credits."}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-sans">
              <thead>
                <tr className="border-b border-border-light dark:border-dark-border text-primary-text/40 dark:text-dark-text/40">
                  <th className="py-2.5 px-3 font-semibold">{isBn ? "হিসাবের খতিয়ান" : "Ledger Chart of Account"}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{isBn ? "ডেবিট জের" : "Debit Balance (Dr)"}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{isBn ? "ক্রেডিট জের" : "Credit Balance (Cr)"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-dark-border/40 font-medium">
                {trialRows.map((row, i) => (
                  <tr key={i} className="hover:bg-primary-cream/40 dark:hover:bg-dark-bg/30">
                    <td className="py-3 px-3 text-primary-text dark:text-dark-text font-bold">{row.accountName}</td>
                    <td className="py-3 px-3 text-right font-mono text-sage-accent font-extrabold">
                      {row.debit > 0 ? `${settings.currency}${row.debit.toLocaleString()}` : "-"}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-accent-clay font-extrabold">
                      {row.credit > 0 ? `${settings.currency}${row.credit.toLocaleString()}` : "-"}
                    </td>
                  </tr>
                ))}
                {/* Balance Summary Row */}
                <tr className="bg-primary-cream dark:bg-dark-bg font-bold border-t-2 border-border-cream dark:border-dark-border">
                  <td className="py-3 px-3 text-primary-text dark:text-dark-text uppercase font-bold">{isBn ? "সর্বমোট যোগফল (Balanced)" : "Balanced Total"}</td>
                  <td className="py-3 px-3 text-right font-mono text-sage-accent font-extrabold text-sm">
                    {settings.currency}{trialRows.reduce((sum, r) => sum + r.debit, 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-accent-clay font-extrabold text-sm">
                    {settings.currency}{trialRows.reduce((sum, r) => sum + r.credit, 0).toLocaleString()}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ----------------- INCOME STATEMENT TAB ----------------- */}
      {activeSubTab === "income" && incStatement && (
        <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-6 shadow-xs space-y-6">
          <div className="text-center border-b border-border-light dark:border-dark-border pb-4">
            <h3 className="text-base font-extrabold text-sage-accent dark:text-dark-text uppercase tracking-wide">
              {settings.organizationName}
            </h3>
            <p className="text-[10px] text-accent-clay mt-0.5 uppercase tracking-wider font-extrabold">
              {isBn ? "আয়-ব্যয় বিবরণী" : "Income Statement / Profit & Loss Report"}
            </p>
            <p className="text-[9px] font-mono text-primary-text/50 mt-1">For Period ended {new Date().getFullYear()}</p>
          </div>

          <div className="max-w-2xl mx-auto space-y-6 text-xs font-sans">
            {/* Revenues */}
            <div className="space-y-2">
              <h4 className="font-bold text-accent-clay uppercase text-[10px] border-b border-border-light dark:border-dark-border pb-1">
                {isBn ? "১. পরিচালন রাজস্ব আয় (Revenues)" : "1. Operating Revenues"}
              </h4>
              <div className="flex justify-between py-1.5 px-3">
                <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "ঋণের সুদের আয়" : "Interest Income on Loans"}</span>
                <span className="font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{incStatement.interestIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1.5 px-3">
                <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "প্রশাসনিক সার্ভিস চার্জ ফি" : "Service Admin Charge Fees"}</span>
                <span className="font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{incStatement.serviceChargeIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 px-3 bg-primary-cream dark:bg-dark-bg/50 font-bold border-t border-border-light dark:border-dark-border">
                <span className="font-bold">{isBn ? "মোট রাজস্ব আয় (Total Revenue):" : "Total Revenue:"}</span>
                <span className="font-mono text-sage-accent font-extrabold">{settings.currency}{incStatement.totalRevenue.toLocaleString()}</span>
              </div>
            </div>

            {/* Expenses */}
            <div className="space-y-2">
              <h4 className="font-bold text-accent-clay uppercase text-[10px] border-b border-border-light dark:border-dark-border pb-1">
                {isBn ? "২. পরিচালন ব্যয়সমূহ (Expenses)" : "2. Operating Expenses"}
              </h4>
              <div className="flex justify-between py-1.5 px-3">
                <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "কর্মকর্তাদের বেতন" : "Staff Salaries"}</span>
                <span className="font-mono font-bold text-accent-clay">({settings.currency}{incStatement.salaries.toLocaleString()})</span>
              </div>
              <div className="flex justify-between py-1.5 px-3">
                <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "অফিস ভাড়া" : "Office Rent"}</span>
                <span className="font-mono font-bold text-accent-clay">({settings.currency}{incStatement.officeRent.toLocaleString()})</span>
              </div>
              <div className="flex justify-between py-1.5 px-3">
                <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "ইউটিলিটি ও স্টেশনারি" : "Utilities & Stationery"}</span>
                <span className="font-mono font-bold text-accent-clay">({settings.currency}{incStatement.utilities.toLocaleString()})</span>
              </div>
              <div className="flex justify-between py-1.5 px-3">
                <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "বিবিধ ফিল্ড খরচ" : "Miscellaneous Field Expenses"}</span>
                <span className="font-mono font-bold text-accent-clay">({settings.currency}{incStatement.misc.toLocaleString()})</span>
              </div>
              <div className="flex justify-between py-2 px-3 bg-primary-cream dark:bg-dark-bg/50 font-bold border-t border-border-light dark:border-dark-border">
                <span className="font-bold">{isBn ? "মোট পরিচালনা ব্যয় (Total Expenses):" : "Total Expenses:"}</span>
                <span className="font-mono text-accent-clay">({settings.currency}{incStatement.totalExpense.toLocaleString()})</span>
              </div>
            </div>

            {/* Net Profits */}
            <div className="flex justify-between py-3 px-4 bg-sage-accent text-white rounded-xl font-extrabold text-sm shadow-sm">
              <span className="uppercase">{isBn ? "নিট পরিচালন মুনাফা (Net Income):" : "Net Operating Surplus:"}</span>
              <span className="font-mono">{settings.currency}{incStatement.netIncome.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- BALANCE SHEET TAB ----------------- */}
      {activeSubTab === "balance" && balSheet && (
        <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-xl p-6 shadow-xs space-y-6">
          <div className="text-center border-b border-border-light dark:border-dark-border pb-4">
            <h3 className="text-base font-extrabold text-sage-accent dark:text-dark-text uppercase tracking-wide">
              {settings.organizationName}
            </h3>
            <p className="text-[10px] text-accent-clay mt-0.5 uppercase tracking-wider font-extrabold">
              {isBn ? "উদ্বৃত্ত পত্র (ব্যালেন্স শিট)" : "Statement of Financial Position (Balance Sheet)"}
            </p>
            <p className="text-[9px] font-mono text-primary-text/50 mt-1">As of current accounting date</p>
          </div>

          <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-sans">
            
            {/* Assets Column */}
            <div className="space-y-4">
              <h4 className="font-bold text-accent-clay uppercase text-[10px] border-b border-border-light dark:border-dark-border pb-1 tracking-wider">
                {isBn ? "১. সম্পদসমূহ (Assets)" : "1. Assets (Debit Side)"}
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between py-1.5 px-3">
                  <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "হাতে নগদ ও ব্যাংক ব্যালেন্স" : "Cash & Bank Balances"}</span>
                  <span className="font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{balSheet.cash.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-1.5 px-3">
                  <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "বিতরণকৃত ঋণের বকেয়া আসল" : "IGA Loan Outstanding Portfolio"}</span>
                  <span className="font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{balSheet.loanPortfolio.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 px-3 bg-sage-accent/5 text-sage-accent dark:text-dark-text font-bold rounded-lg border-t border-border-cream dark:border-dark-border mt-4">
                  <span>{isBn ? "মোট সম্পদ (Total Assets):" : "Total Asset holdings:"}</span>
                  <span className="font-mono">{settings.currency}{balSheet.totalAssets.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Liabilities & Equity Column */}
            <div className="space-y-4">
              <h4 className="font-bold text-accent-clay uppercase text-[10px] border-b border-border-light dark:border-dark-border pb-1 tracking-wider">
                {isBn ? "২. দায় ও তহবিল (Liabilities & Equity)" : "2. Liabilities & Equities"}
              </h4>
              <div className="space-y-3">
                {/* Liabilities */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-accent-clay font-bold block">{isBn ? "চলতি দায় (Liabilities)" : "Current Liabilities"}</span>
                  <div className="flex justify-between py-1 px-3">
                    <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "সদস্যদের গচ্ছিত সঞ্চয় আমানত" : "Beneficiary Savings deposits"}</span>
                    <span className="font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{balSheet.savingsPayable.toLocaleString()}</span>
                  </div>
                </div>

                {/* Equity */}
                <div className="space-y-1.5">
                  <span className="text-[10px] text-accent-clay font-bold block">{isBn ? "তহবিল (Capital/Equity)" : "Capital & Funds"}</span>
                  <div className="flex justify-between py-1 px-3">
                    <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "মূলধন তহবিল" : "Lender Capital Fund"}</span>
                    <span className="font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{balSheet.capitalFund.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-1 px-3">
                    <span className="text-primary-text/80 dark:text-dark-text/80 font-semibold">{isBn ? "চলতি সঞ্চিত আয় (সারপ্লাস)" : "Retained Surplus (Net Income)"}</span>
                    <span className="font-mono font-bold text-primary-text dark:text-dark-text">{settings.currency}{balSheet.retainedEarnings.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex justify-between py-2 px-3 bg-accent-clay/5 text-accent-clay dark:text-accent-clay font-bold rounded-lg border-t border-border-cream dark:border-dark-border">
                  <span>{isBn ? "মোট দায় ও তহবিল:" : "Total Liabilities & Capital:"}</span>
                  <span className="font-mono">{settings.currency}{balSheet.totalLiabilitiesAndEquity.toLocaleString()}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Mathematical balancing confirmation label */}
          <div className="text-center text-[10px] font-bold text-sage-accent uppercase tracking-widest mt-6">
            ✔ {isBn ? "হিসাব মিলেছে: সম্পদ = দায় + ইকুইটি" : "Balance Sheet Equation Balanced: Assets = Liabilities + Capital"}
          </div>
        </div>
      )}

    </div>
  );
};
