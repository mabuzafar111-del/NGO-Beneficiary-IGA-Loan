import React from "react";
import { Beneficiary, Loan, Collection, Savings, JournalEntry, Settings } from "../types";

interface OfficialReceiptPrintProps {
  settings: Settings;
  beneficiary: Beneficiary;
  collection?: Collection;
  savings?: Savings;
  loan?: Loan;
  lang: "bn" | "en";
}

export const OfficialReceiptPrint: React.FC<OfficialReceiptPrintProps> = ({
  settings,
  beneficiary,
  collection,
  savings,
  loan,
  lang
}) => {
  const isBn = lang === "bn";
  const dateStr = collection?.date || savings?.date || new Date().toISOString().split("T")[0];
  const receiptNo = collection?.receiptNo || savings?.id || "REC-TEMP";
  const title = collection
    ? (isBn ? "ঋণ কিস্তি আদায় রসিদ" : "IGA Loan Collection Receipt")
    : (isBn ? "সঞ্চয় হিসাব জমা/উত্তোলন রসিদ" : "Savings Deposit/Withdrawal Receipt");

  return (
    <div className="p-8 max-w-2xl mx-auto bg-white border-2 border-double border-slate-300 rounded-sm font-sans text-slate-800 print:border-none print:p-0">
      {/* Header */}
      <div className="text-center border-b pb-4 mb-4">
        <h1 className="text-xl font-bold tracking-tight text-indigo-700 uppercase">
          {settings.organizationName}
        </h1>
        <p className="text-xs text-slate-500 mt-1">{settings.address}</p>
        <p className="text-xs font-medium text-slate-600 mt-0.5">
          {isBn ? "মোবাইল: " : "Phone: "} {settings.phone} | {isBn ? "ইমেইল: " : "Email: "} {settings.email}
        </p>
      </div>

      {/* Receipt Title */}
      <div className="text-center mb-6">
        <span className="bg-slate-100 border px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-slate-700">
          {title}
        </span>
      </div>

      {/* Meta Details */}
      <div className="grid grid-cols-2 gap-4 text-xs mb-6 bg-slate-50 p-3 rounded-md border border-slate-100">
        <div>
          <p className="mb-1">
            <strong className="text-slate-500">{isBn ? "রসিদ নম্বর:" : "Receipt No:"}</strong>{" "}
            <span className="font-mono font-semibold">{receiptNo}</span>
          </p>
          <p>
            <strong className="text-slate-500">{isBn ? "তারিখ:" : "Date:"}</strong>{" "}
            <span>{dateStr}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="mb-1">
            <strong className="text-slate-500">{isBn ? "সুবিধাভোগী আইডি:" : "Beneficiary ID:"}</strong>{" "}
            <span className="font-mono font-semibold">{beneficiary.id}</span>
          </p>
          <p>
            <strong className="text-slate-500">{isBn ? "মোবাইল:" : "Mobile:"}</strong>{" "}
            <span>{beneficiary.mobile}</span>
          </p>
        </div>
      </div>

      {/* Body Details */}
      <table className="w-full text-left border-collapse text-xs mb-8">
        <thead>
          <tr className="border-b bg-slate-100/50">
            <th className="p-2 font-semibold text-slate-600">{isBn ? "বিবরণ" : "Description"}</th>
            <th className="p-2 font-semibold text-slate-600 text-right">{isBn ? "পরিমাণ" : "Amount"}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="p-2 py-3">
              <p className="font-medium">{isBn ? "সদস্যের নাম" : "Beneficiary Name"}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {isBn ? "পিতা/স্বামী: " : "Father/Husband: "} {beneficiary.fatherHusbandName}
              </p>
            </td>
            <td className="p-2 text-right font-semibold text-slate-700">{beneficiary.name}</td>
          </tr>
          
          {collection && (
            <>
              <tr className="border-b">
                <td className="p-2 py-3">
                  <p className="font-medium">{isBn ? "ঋণ কিস্তি আদায়" : "Loan Repayment"}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isBn ? "ঋণ আইডি: " : "Loan ID: "} {loan?.id} | {isBn ? "কিস্তি নম্বর: " : "Installment No: "} {collection.installmentNo}
                  </p>
                </td>
                <td className="p-2 text-right font-semibold text-slate-700">
                  {settings.currency} {collection.amountPaid.toLocaleString()}
                </td>
              </tr>
              {collection.penaltyAmount > 0 && (
                <tr className="border-b">
                  <td className="p-2 py-3 text-red-500">{isBn ? "জরিমানা / বিলম্ব ফি" : "Penalty / Late Fee"}</td>
                  <td className="p-2 text-right font-semibold text-red-600">
                    {settings.currency} {collection.penaltyAmount.toLocaleString()}
                  </td>
                </tr>
              )}
            </>
          )}

          {savings && (
            <tr className="border-b">
              <td className="p-2 py-3">
                <p className="font-medium">
                  {savings.type === "deposit"
                    ? (isBn ? "সঞ্চয় জমা" : "Savings Deposit")
                    : (isBn ? "সঞ্চয় উত্তোলন" : "Savings Withdrawal")}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{savings.remarks}</p>
              </td>
              <td className="p-2 text-right font-semibold text-slate-700">
                {settings.currency} {savings.amount.toLocaleString()}
              </td>
            </tr>
          )}

          {/* Grand Total */}
          <tr className="bg-slate-50 font-bold text-sm">
            <td className="p-3 text-right">{isBn ? "সর্বমোট আদায়:" : "Grand Total:"}</td>
            <td className="p-3 text-right text-indigo-700">
              {settings.currency}{" "}
              {collection
                ? (collection.amountPaid + collection.penaltyAmount).toLocaleString()
                : savings?.amount.toLocaleString()}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Signature Lines */}
      <div className="grid grid-cols-2 gap-12 text-center text-xs mt-16 pt-6 border-t border-dashed">
        <div>
          <div className="h-6"></div>
          <p className="border-t border-slate-300 pt-2 font-medium text-slate-600">
            {isBn ? "গ্রাহক স্বাক্ষর" : "Beneficiary Signature"}
          </p>
        </div>
        <div>
          <div className="h-6"></div>
          <p className="border-t border-slate-300 pt-2 font-medium text-slate-600">
            {isBn ? "আদায়কারী কর্মকর্তা" : "Authorized Officer"}
          </p>
        </div>
      </div>
    </div>
  );
};

interface LoanAgreementPrintProps {
  settings: Settings;
  beneficiary: Beneficiary;
  loan: Loan;
  lang: "bn" | "en";
}

export const LoanAgreementPrint: React.FC<LoanAgreementPrintProps> = ({
  settings,
  beneficiary,
  loan,
  lang
}) => {
  const isBn = lang === "bn";
  const interestAmount = (loan.loanAmount * loan.interestRate) / 100;
  const serviceCharge = (loan.loanAmount * loan.serviceCharge) / 100;
  const totalRepayable = loan.loanAmount + interestAmount;

  return (
    <div className="p-12 max-w-3xl mx-auto bg-white border-4 border-double border-slate-400 rounded-sm font-sans text-slate-800 leading-relaxed print:border-none print:p-0">
      {/* Header */}
      <div className="text-center border-b-2 pb-5 mb-6">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
          {settings.organizationName}
        </h1>
        <p className="text-xs text-slate-500 mt-1">{settings.address}</p>
        <p className="text-xs font-semibold text-indigo-700 tracking-widest uppercase mt-2">
          {isBn ? "আইজিএ ক্ষুদ্রঋণ বিভাগ - ঋণ চুক্তিপত্র" : "IGA Micro-Finance Department - Loan Deed Agreement"}
        </p>
      </div>

      {/* Content */}
      <div className="text-xs space-y-4 text-justify">
        <div className="flex justify-between font-mono bg-slate-50 p-2.5 rounded border mb-4">
          <span><strong>{isBn ? "ঋণ আইডি:" : "Loan ID:"}</strong> {loan.id}</span>
          <span><strong>{isBn ? "তারিখ:" : "Agreement Date:"}</strong> {loan.disbursementDate}</span>
        </div>

        <p>
          {isBn ? (
            <>
              এই চুক্তিপত্রটি আজ <strong>{loan.disbursementDate}</strong> তারিখে <strong>{settings.organizationName}</strong> (অত্র সংস্থাকে ১ম পক্ষ বা ঋণদানকারী পক্ষ হিসেবে গণ্য করা হবে) এবং সুবিধাভোগী সদস্য <strong>{beneficiary.name}</strong>, পিতা/স্বামী: {beneficiary.fatherHusbandName}, গ্রাম: {beneficiary.village}, ইউনিয়ন: {beneficiary.union}, উপজেলা: {beneficiary.upazila}, জেলা: {beneficiary.district} (অত্র সদস্যকে ২য় পক্ষ বা ঋণগ্রহীতা পক্ষ হিসেবে গণ্য করা হবে) এর মধ্যে সম্পাদিত হলো।
            </>
          ) : (
            <>
              This Loan Agreement Deed is made on <strong>{loan.disbursementDate}</strong> between <strong>{settings.organizationName}</strong> (hereinafter called the "First Party" or "Lender") and the registered NGO Beneficiary member <strong>{beneficiary.name}</strong>, Father/Husband: {beneficiary.fatherHusbandName}, Village: {beneficiary.village}, Union: {beneficiary.union}, Upazila: {beneficiary.upazila}, District: {beneficiary.district} (hereinafter called the "Second Party" or "Borrower").
            </>
          )}
        </p>

        <h3 className="text-sm font-bold border-b pb-1 pt-2 text-indigo-800">
          {isBn ? "ঋণের তফসিল ও অর্থনৈতিক বিবরণ:" : "Schedule of Loan & Repayment Terms:"}
        </h3>

        <table className="w-full text-left border-collapse text-xs">
          <tbody>
            <tr className="border-b">
              <td className="py-2 text-slate-500 font-medium">{isBn ? "ঋণের পরিমাণ (মূলধন):" : "Disbursed Principal Amount:"}</td>
              <td className="py-2 font-bold text-slate-800">{settings.currency} {loan.loanAmount.toLocaleString()}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 text-slate-500 font-medium">{isBn ? "সুদের হার ও পরিমাণ:" : "Interest Rate & Sum:"}</td>
              <td className="py-2 font-semibold text-slate-800">{loan.interestRate}% (Total: {settings.currency} {interestAmount.toLocaleString()})</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 text-slate-500 font-medium">{isBn ? "প্রশাসনিক সার্ভিস চার্জ:" : "Service Admin Charge:"}</td>
              <td className="py-2 font-semibold text-slate-800">{loan.serviceCharge}% (Total: {settings.currency} {serviceCharge.toLocaleString()})</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 text-slate-500 font-medium">{isBn ? "সর্বমোট পরিশোধযোগ্য পরিমাণ:" : "Total Repayable (With Interest):"}</td>
              <td className="py-2 font-extrabold text-indigo-700">{settings.currency} {totalRepayable.toLocaleString()}</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 text-slate-500 font-medium">{isBn ? "কিস্তির ধরন ও সংখ্যা:" : "Repayment Cycle & Counts:"}</td>
              <td className="py-2 font-semibold text-slate-800">{loan.installmentType === "weekly" ? (isBn ? "সাপ্তাহিক" : "Weekly") : (isBn ? "মাসিক" : "Monthly")} ({loan.totalInstallments} {isBn ? "টি" : "Installments"})</td>
            </tr>
            <tr className="border-b">
              <td className="py-2 text-slate-500 font-medium">{isBn ? "প্রতি কিস্তির পরিমাণ:" : "Each Installment Amount:"}</td>
              <td className="py-2 font-extrabold text-slate-800">{settings.currency} {loan.installmentAmount.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        <h3 className="text-sm font-bold border-b pb-1 pt-2 text-indigo-800">
          {isBn ? "শর্তাবলী:" : "Terms and Covenants:"}
        </h3>

        <ol className="list-decimal pl-4 space-y-1.5">
          {isBn ? (
            <>
              <li>ঋণগ্রহীতা এই মর্মে সম্মতি দিচ্ছেন যে তিনি আইজিএ (উপার্জনক্ষম কাজের উন্নয়ন) উদ্দেশ্যে এই ঋণ গ্রহণ করছেন এবং তা চুক্তি অনুযায়ী নিয়মিত কিস্তির মাধ্যমে পরিশোধ করতে বাধ্য থাকিবেন।</li>
              <li>কিস্তির টাকা পরিশোধে ব্যর্থতা অত্র ঋণ পরিশোধখেলাপি হিসেবে গণ্য করা হবে এবং সংস্থা বিলম্ব জরিমানা অথবা আইনি ব্যবস্থা গ্রহণের অধিকার সংরক্ষণ করে।</li>
              <li>সুবিধাভোগীর সঞ্চয় ব্যালেন্স ঋণের জামানত হিসেবে সংস্থায় জমা থাকবে। নিয়মিত কিস্তি সম্পূর্ণ পরিশোধ না হওয়া পর্যন্ত কোনো সঞ্চয় উত্তোলন করা যাবে না।</li>
            </>
          ) : (
            <>
              <li>The Borrower agrees that this loan is strictly allocated for income-generating activities (IGA) and is legally bound to pay back with interest in a scheduled manner.</li>
              <li>Failure to pay successive installments may result in penalties, loan default classification, and the NGO reserves the right to seek recovery from collateral/guarantors.</li>
              <li>The Borrower's savings balance acts as collateral. No major withdrawals can be executed from the savings account until the current loan is fully recovered.</li>
            </>
          )}
        </ol>

        {/* Footer Signatures */}
        <div className="grid grid-cols-3 gap-8 text-center text-[10px] mt-24 pt-8 border-t border-slate-200">
          <div>
            <div className="h-8"></div>
            <p className="border-t pt-1 font-semibold">{isBn ? "ঋণগ্রহীতার স্বাক্ষর" : "Borrower (2nd Party)"}</p>
          </div>
          <div>
            <div className="h-8"></div>
            <p className="border-t pt-1 font-semibold">{isBn ? "সাক্ষীগণের স্বাক্ষর" : "Witness Signatures"}</p>
          </div>
          <div>
            <div className="h-8"></div>
            <p className="border-t pt-1 font-semibold">{isBn ? "ঋণ অনুমোদনকারী কর্মকর্তা" : "For NGO Authority"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MemberCardPrintProps {
  settings: Settings;
  beneficiary: Beneficiary;
  lang: "bn" | "en";
}

export const MemberCardPrint: React.FC<MemberCardPrintProps> = ({ settings, beneficiary, lang }) => {
  const isBn = lang === "bn";
  const defaultPhoto = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/><circle cx='12' cy='7' r='4'/></svg>";

  return (
    <div className="w-[336px] h-[528px] mx-auto bg-gradient-to-b from-indigo-50 to-white border-2 border-indigo-600 rounded-xl p-4 shadow-lg text-slate-800 flex flex-col justify-between font-sans relative overflow-hidden print:shadow-none print:border-2">
      {/* Decorative Top Arch */}
      <div className="absolute top-0 left-0 right-0 h-2 bg-indigo-600" />

      {/* Header */}
      <div className="text-center mt-2">
        <h2 className="text-[13px] font-extrabold text-indigo-700 tracking-tight leading-tight uppercase line-clamp-2">
          {settings.organizationName}
        </h2>
        <p className="text-[9px] text-slate-500 mt-0.5 uppercase tracking-wider">
          {isBn ? "অফিসিয়াল সদস্য কার্ড" : "Official Member ID Card"}
        </p>
      </div>

      {/* Main Grid */}
      <div className="my-3 flex items-center justify-around gap-2 bg-white/70 p-2 rounded-lg border border-indigo-50">
        <div className="w-[85px] h-[105px] border-2 border-indigo-200 rounded-md overflow-hidden bg-slate-100 flex items-center justify-center">
          <img
            src={beneficiary.photo || defaultPhoto}
            alt="Beneficiary"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex-1 text-[11px] space-y-1">
          <p className="text-[12px] font-bold text-indigo-900 leading-tight">{beneficiary.name}</p>
          <p className="text-[9px] text-slate-500 uppercase font-mono tracking-tight font-semibold">
            {isBn ? "আইডি:" : "ID:"} {beneficiary.id}
          </p>
          <p className="text-slate-600 line-clamp-1">
            <span className="font-semibold">{isBn ? "মোবাইল:" : "Mob:"}</span> {beneficiary.mobile}
          </p>
          <p className="text-slate-600 line-clamp-1">
            <span className="font-semibold">{isBn ? "গ্রাম:" : "Vill:"}</span> {beneficiary.village}
          </p>
          <p className="text-slate-600 line-clamp-1">
            <span className="font-semibold">{isBn ? "এনআইডি:" : "NID:"}</span> {beneficiary.nid}
          </p>
        </div>
      </div>

      {/* Bottom barcodes and QR codes */}
      <div className="border-t border-dashed border-indigo-100 pt-3 flex items-center justify-between">
        {/* Simulating a QR Code block */}
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border bg-white p-1 rounded flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full text-slate-800">
              {/* Custom SVG QR Code Sim */}
              <rect width="100" height="100" fill="white" />
              <rect x="10" y="10" width="25" height="25" fill="currentColor" />
              <rect x="15" y="15" width="15" height="15" fill="white" />
              <rect x="18" y="18" width="9" height="9" fill="currentColor" />
              
              <rect x="65" y="10" width="25" height="25" fill="currentColor" />
              <rect x="70" y="15" width="15" height="15" fill="white" />
              <rect x="73" y="18" width="9" height="9" fill="currentColor" />
              
              <rect x="10" y="65" width="25" height="25" fill="currentColor" />
              <rect x="15" y="70" width="15" height="15" fill="white" />
              <rect x="18" y="73" width="9" height="9" fill="currentColor" />

              <rect x="45" y="45" width="15" height="15" fill="currentColor" />
              <rect x="50" y="10" width="8" height="25" fill="currentColor" />
              <rect x="10" y="50" width="25" height="8" fill="currentColor" />
              <rect x="45" y="70" width="15" height="18" fill="currentColor" />
              <rect x="70" y="45" width="18" height="15" fill="currentColor" />
              <rect x="75" y="75" width="12" height="12" fill="currentColor" />
            </svg>
          </div>
          <span className="text-[7px] text-slate-400 mt-1 uppercase font-semibold">QR Scan Link</span>
        </div>

        {/* Simulating Barcode */}
        <div className="flex-1 flex flex-col items-center justify-center pl-2">
          <div className="w-full h-10 bg-white border border-slate-100 flex items-center justify-around py-1.5 px-2 rounded">
            {[1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2].map((bar, i) => (
              <div
                key={i}
                className="h-full bg-slate-900"
                style={{ width: `${bar}px` }}
              />
            ))}
          </div>
          <span className="text-[8px] font-mono mt-1 text-slate-500 font-semibold">{beneficiary.id}</span>
        </div>
      </div>

      {/* Card Terms */}
      <div className="border-t border-indigo-100 pt-2 text-[7.5px] text-slate-400 text-center leading-tight">
        {isBn ? (
          "অত্র কার্ডটি এনজিওর একটি দলিল। কার্ড হারিয়ে গেলে অবিলম্বে নিকটস্থ ব্রাঞ্চে অবহিত করুন।"
        ) : (
          "This card is properties of NGO organization. If found please return to the nearest branch."
        )}
      </div>
    </div>
  );
};
