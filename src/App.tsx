import React, { useState, useEffect } from "react";
import {
  Users, TrendingUp, PiggyBank, Landmark, Receipt, BookOpen,
  FileText, Database, Settings as SettingsIcon, LogOut, Globe,
  Sun, Moon, Plus, Search, Filter, Trash2, Edit, Printer,
  Download, ShieldAlert, QrCode, Maximize2, Minimize2,
  ChevronRight, Info, RefreshCw, CheckCircle, AlertCircle, X,
  FileSpreadsheet, Eye, Folders
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  User, Settings, Group, Beneficiary, Loan, Savings, Collection,
  Expense, TRANSLATIONS
} from "./types";

// Import custom extracted sub-views
import { LoginView } from "./components/LoginView";
import { CustomBarChart, CustomPieChart } from "./components/DashboardCharts";
import { AccountingView } from "./components/AccountingView";
import { ReportsView } from "./components/ReportsView";
import { SystemBackupView } from "./components/SystemBackupView";
import {
  OfficialReceiptPrint, LoanAgreementPrint, MemberCardPrint
} from "./components/A4PrintLayouts";

// Import modals
import { BeneficiaryModal } from "./components/BeneficiaryModal";
import { BeneficiaryDetailsModal } from "./components/BeneficiaryDetailsModal";
import { LoanModal } from "./components/LoanModal";
import { SavingsModal } from "./components/SavingsModal";
import { CollectionModal } from "./components/CollectionModal";
import { ExpenseModal } from "./components/ExpenseModal";

export default function App() {
  // Session States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessionToken, setSessionToken] = useState<string>("");

  // System Configurations
  const [settings, setSettings] = useState<Settings>({
    organizationName: "Asha Microfinance & IGA Development NGO",
    logoUrl: "",
    address: "House 24, Road 4, Sector 10, Uttara, Dhaka, Bangladesh",
    phone: "+880 1712-345678",
    email: "info@asha-iga-ngo.org",
    currency: "৳",
    language: "en"
  });
  const [lang, setLang] = useState<"en" | "bn">("en");
  const [darkMode, setDarkMode] = useState<boolean>(false);

  // Active DB states
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [savingsList, setSavingsList] = useState<Savings[]>([]);
  const [collectionsList, setCollectionsList] = useState<Collection[]>([]);
  const [expensesList, setExpensesList] = useState<Expense[]>([]);
  const [groupsList, setGroupsList] = useState<Group[]>([]);

  // UI Navigation states
  const [sidebarTab, setSidebarTab] = useState<string>("dashboard");
  const [loading, setLoading] = useState<boolean>(false);
  const [notify, setNotify] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Search & Filter conditions
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGender, setSelectedGender] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  // Modals visibility states
  const [isBeneficiaryModalOpen, setIsBeneficiaryModalOpen] = useState(false);
  const [activeBeneficiary, setActiveBeneficiary] = useState<Beneficiary | undefined>(undefined);
  const [isBeneficiaryDetailsModalOpen, setIsBeneficiaryDetailsModalOpen] = useState(false);
  const [detailsBeneficiary, setDetailsBeneficiary] = useState<Beneficiary | undefined>(undefined);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [activeLoan, setActiveLoan] = useState<Loan | undefined>(undefined);
  const [isSavingsModalOpen, setIsSavingsModalOpen] = useState(false);
  const [selectedSavingsToEdit, setSelectedSavingsToEdit] = useState<Savings | null>(null);
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const [selectedCollectionToEdit, setSelectedCollectionToEdit] = useState<Collection | null>(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Print Preview Active items
  const [printRecord, setPrintRecord] = useState<{
    type: "receipt" | "agreement" | "card";
    beneficiary: Beneficiary;
    collection?: Collection;
    savings?: Savings;
    loan?: Loan;
  } | null>(null);

  // Custom Deletion Confirm state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteConfirmLoanId, setDeleteConfirmLoanId] = useState<string | null>(null);

  // System settings form state
  const [orgNameForm, setOrgNameForm] = useState("");
  const [orgPhoneForm, setOrgPhoneForm] = useState("");
  const [orgEmailForm, setOrgEmailForm] = useState("");
  const [orgAddressForm, setOrgAddressForm] = useState("");
  const [orgCurrencyForm, setOrgCurrencyForm] = useState("");

  // Auto load configurations and states
  const loadSystemData = async () => {
    setLoading(true);
    try {
      const [resB, resL, resSav, resColl, resExp, resSet, resG] = await Promise.all([
        fetch("/api/beneficiaries"),
        fetch("/api/loans"),
        fetch("/api/savings"),
        fetch("/api/collections"),
        fetch("/api/expenses"),
        fetch("/api/settings"),
        fetch("/api/groups")
      ]);

      const dataB = await resB.json();
      const dataL = await resL.json();
      const dataSav = await resSav.json();
      const dataColl = await resColl.json();
      const dataExp = await resExp.json();
      const dataSet = await resSet.json();
      const dataG = await resG.json();

      setBeneficiaries(dataB || []);
      setLoans(dataL || []);
      setSavingsList(dataSav || []);
      setCollectionsList(dataColl || []);
      setExpensesList(dataExp || []);
      setGroupsList(dataG || []);
      
      if (dataSet && dataSet.organizationName) {
        setSettings(dataSet);
        setLang(dataSet.language);
        setOrgNameForm(dataSet.organizationName);
        setOrgPhoneForm(dataSet.phone);
        setOrgEmailForm(dataSet.email);
        setOrgAddressForm(dataSet.address);
        setOrgCurrencyForm(dataSet.currency);
      }
    } catch (err) {
      console.error("Error loading offline system databases", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Standard session load
    const savedUser = localStorage.getItem("ngo_user");
    const savedToken = localStorage.getItem("ngo_token");
    if (savedUser && savedToken) {
      setCurrentUser(JSON.parse(savedUser));
      setSessionToken(savedToken);
    }
    loadSystemData();
  }, []);

  // Update theme classes on toggle
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  const handleLoginSuccess = (user: User, token: string) => {
    setCurrentUser(user);
    setSessionToken(token);
    localStorage.setItem("ngo_user", JSON.stringify(user));
    localStorage.setItem("ngo_token", token);
    setNotify({
      type: "success",
      text: lang === "bn" ? "সফলভাবে লগইন হয়েছে!" : "Login successful! Welcome to dashboard."
    });
    setTimeout(() => setNotify(null), 3000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSessionToken("");
    localStorage.removeItem("ngo_user");
    localStorage.removeItem("ngo_token");
  };

  // ----------------------------------------------------
  // MUTATION TRIGGERS (API Calls)
  // ----------------------------------------------------
  const handleSaveBeneficiary = async (bData: Omit<Beneficiary, "id" | "qrCode" | "barcode">) => {
    try {
      const url = activeBeneficiary ? `/api/beneficiaries/${activeBeneficiary.id}` : "/api/beneficiaries";
      const method = activeBeneficiary ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save member");

      setNotify({
        type: "success",
        text: lang === "bn" ? "সুবিধাভোগী তথ্য সংরক্ষিত হয়েছে!" : "Beneficiary details saved successfully!"
      });
      setTimeout(() => setNotify(null), 3000);
      loadSystemData();
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleDeleteBeneficiary = (id: string) => {
    setDeleteConfirmId(id);
  };

  const executeDeleteBeneficiary = async (id: string) => {
    try {
      const res = await fetch(`/api/beneficiaries/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete");

      setNotify({
        type: "success",
        text: lang === "bn" ? "সদস্য সফলভাবে মুছে ফেলা হয়েছে!" : "Member successfully deleted!"
      });
      setTimeout(() => setNotify(null), 3000);
      loadSystemData();
      setIsBeneficiaryModalOpen(false);
      setActiveBeneficiary(undefined);
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleSaveLoan = async (loanData: any) => {
    try {
      const url = activeLoan ? `/api/loans/${activeLoan.id}` : "/api/loans";
      const method = activeLoan ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loanData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save loan");

      setNotify({
        type: "success",
        text: activeLoan 
          ? (lang === "bn" ? "ঋণ তথ্য সফলভাবে সংশোধন করা হয়েছে!" : "Loan details successfully updated!")
          : (lang === "bn" ? "ঋণ বিতরণ সম্পন্ন হয়েছে!" : "Loan disburse processed! Accounting books updated.")
      });
      setTimeout(() => setNotify(null), 3000);
      loadSystemData();
      setActiveLoan(undefined);
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleDeleteLoan = (id: string) => {
    setDeleteConfirmLoanId(id);
  };

  const executeDeleteLoan = async (id: string) => {
    try {
      const res = await fetch(`/api/loans/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete loan");

      setNotify({
        type: "success",
        text: lang === "bn" ? "ঋণ সফলভাবে মুছে ফেলা হয়েছে!" : "Loan record successfully deleted!"
      });
      setTimeout(() => setNotify(null), 3000);
      loadSystemData();
      setIsLoanModalOpen(false);
      setActiveLoan(undefined);
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleSaveSavings = async (savingsData: any) => {
    try {
      const isEditing = !!selectedSavingsToEdit;
      const url = isEditing ? `/api/savings/${selectedSavingsToEdit.id}` : "/api/savings";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(savingsData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process savings");

      setNotify({
        type: "success",
        text: lang === "bn" 
          ? (isEditing ? "সঞ্চয় বিবরণী সফলভাবে পরিবর্তন করা হয়েছে!" : "সঞ্চয় লেনদেন রেকর্ড করা হয়েছে!") 
          : (isEditing ? "Savings record updated successfully!" : "Savings record saved successfully!")
      });
      setTimeout(() => setNotify(null), 3000);
      setSelectedSavingsToEdit(null);
      loadSystemData();
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleDeleteSavings = async (id: string) => {
    try {
      const res = await fetch(`/api/savings/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete savings record");

      setNotify({
        type: "success",
        text: lang === "bn" ? "সঞ্চয় বিবরণী সফলভাবে মুছে ফেলা হয়েছে!" : "Savings record deleted successfully!"
      });
      setTimeout(() => setNotify(null), 3000);
      setSelectedSavingsToEdit(null);
      loadSystemData();
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleSaveCollection = async (collData: any) => {
    try {
      const isEditing = !!selectedCollectionToEdit;
      const url = isEditing ? `/api/collections/${selectedCollectionToEdit.id}` : "/api/collections";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(collData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process collection");

      setNotify({
        type: "success",
        text: lang === "bn" 
          ? (isEditing ? "কিস্তি রসিদ সংশোধন সম্পন্ন হয়েছে!" : "কিস্তি আদায় সম্পন্ন হয়েছে!") 
          : (isEditing ? "Collection receipt updated successfully!" : "Installment collection completed!")
      });
      setTimeout(() => setNotify(null), 3000);
      setSelectedCollectionToEdit(null);
      loadSystemData();

      // Trigger automatic receipt popup for printing immediately
      const linkedBeneficiary = beneficiaries.find((b) => b.id === collData.beneficiaryId);
      if (linkedBeneficiary) {
        setPrintRecord({
          type: "receipt",
          beneficiary: linkedBeneficiary,
          collection: data
        });
      }
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleDeleteCollection = async (id: string) => {
    try {
      const res = await fetch(`/api/collections/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete collection record");

      setNotify({
        type: "success",
        text: lang === "bn" ? "কিস্তি রসিদ সফলভাবে মুছে ফেলা হয়েছে!" : "Collection receipt deleted successfully!"
      });
      setTimeout(() => setNotify(null), 3000);
      setSelectedCollectionToEdit(null);
      loadSystemData();
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleSaveExpense = async (expData: any) => {
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expData)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save expense");

      setNotify({
        type: "success",
        text: lang === "bn" ? "ব্যয় হিসাব রেকর্ড করা হয়েছে!" : "Expense item logged!"
      });
      setTimeout(() => setNotify(null), 3000);
      loadSystemData();
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete expense");

      setNotify({
        type: "success",
        text: lang === "bn" ? "ব্যয় আইটেমটি বাতিল করা হয়েছে!" : "Expense reversed successfully!"
      });
      setTimeout(() => setNotify(null), 3000);
      loadSystemData();
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationName: orgNameForm,
          phone: orgPhoneForm,
          email: orgEmailForm,
          address: orgAddressForm,
          currency: orgCurrencyForm,
          language: lang
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update settings");

      setSettings(data);
      setNotify({
        type: "success",
        text: lang === "bn" ? "সেটিংস সফলভাবে সংরক্ষিত হয়েছে!" : "Settings saved!"
      });
      setTimeout(() => setNotify(null), 3000);
    } catch (error: any) {
      setNotify({
        type: "error",
        text: error.message
      });
      setTimeout(() => setNotify(null), 5000);
    }
  };

  // ----------------------------------------------------
  // SEARCH / FILTER COMPILATIONS
  // ----------------------------------------------------
  const filteredBeneficiaries = beneficiaries.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.nid.includes(searchQuery) ||
      b.mobile.includes(searchQuery);

    const matchesGender = !selectedGender || b.gender === selectedGender;
    const matchesStatus = !selectedStatus || b.status === selectedStatus;

    return matchesSearch && matchesGender && matchesStatus;
  });

  // ----------------------------------------------------
  // MATHEMATICAL METRICS (AGGREGATES FOR DASHBOARD)
  // ----------------------------------------------------
  const totalBeneficiariesCount = beneficiaries.length;
  const maleCount = beneficiaries.filter((b) => b.gender === "Male").length;
  const femaleCount = beneficiaries.filter((b) => b.gender === "Female").length;

  const totalLoansDisbursedSum = loans.reduce((sum, l) => sum + l.loanAmount, 0);
  const totalRecoveredSum = collectionsList.reduce((sum, c) => sum + c.amountPaid, 0);
  
  // Outstanding Portfolio = Sum(Principal) - Sum(Principal components repaid)
  // Simplified for client calculations:
  const outstandingPortfolio = Math.max(0, totalLoansDisbursedSum - totalRecoveredSum);

  const activeMembersCount = beneficiaries.filter((b) => b.status === "active").length;
  const inactiveMembersCount = beneficiaries.filter((b) => b.status === "inactive").length;

  // Monthly/Today collections simulation
  const todayStr = new Date().toISOString().split("T")[0];
  const todayCollectionsSum = collectionsList
    .filter((c) => c.date === todayStr)
    .reduce((sum, c) => sum + c.amountPaid, 0);

  const monthlyCollectionsSum = collectionsList.reduce((sum, c) => sum + c.amountPaid, 0);

  // Chart data compilation
  const trendsChartData = [
    { name: lang === "bn" ? "ফেব্রুয়ারি" : "Feb", value: 1000 },
    { name: lang === "bn" ? "মার্চ" : "Mar", value: 5500 },
    { name: lang === "bn" ? "এপ্রিল" : "Apr", value: 4500 },
    { name: lang === "bn" ? "মে" : "May", value: todayCollectionsSum || 8000 }
  ];

  const demographicsChartData = [
    { name: lang === "bn" ? "নারী" : "Female", value: femaleCount || 5, color: "#EC4899" },
    { name: lang === "bn" ? "পুরুষ" : "Male", value: maleCount || 2, color: "#3B82F6" }
  ];

  const t = TRANSLATIONS[lang];
  const isBn = lang === "bn";

  // If user is not authenticated, render Login View
  if (!currentUser) {
    return (
      <LoginView
        onLoginSuccess={handleLoginSuccess}
        settings={settings}
        lang={lang}
        setLang={setLang}
      />
    );
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans ${darkMode ? "dark bg-dark-bg text-dark-text" : "bg-primary-cream text-primary-text"} select-none`}>
      
      {/* 1. DESKTOP TITLE BAR SIMULATOR */}
      <div className="bg-sage-dark border-b border-sage-light text-primary-cream/80 text-xs px-4 py-2 flex justify-between items-center select-none shrink-0 font-sans print:hidden">
        <div className="flex items-center gap-3">
          {/* Custom NGO brand logo */}
          <div className="w-5 h-5 bg-accent-clay rounded-md flex items-center justify-center font-black text-white text-[10px]">A</div>
          <span className="font-semibold text-[11px] text-primary-cream/90">
            {settings.organizationName} — {t.databaseStatus}: SQLite v3.45 Offline File
          </span>
        </div>
        
        {/* Offline Badge */}
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 bg-sage-light/30 text-white font-bold border border-sage-light/40 px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A67C52] animate-pulse" />
            {lang === "bn" ? "সিস্টেম অফলাইন - লোকাল ডাটাবেস" : "OFFLINE LOCAL DATABASE ACTIVE"}
          </span>

          {/* Desktop Window Controls simulation */}
          <div className="flex items-center gap-2 border-l border-sage-light/30 pl-4">
            <button className="p-1 hover:bg-sage-light rounded transition-colors" title="Minimize App">
              <Minimize2 size={11} />
            </button>
            <button className="p-1 hover:bg-sage-light rounded transition-colors" title="Maximize App">
              <Maximize2 size={11} />
            </button>
            <button className="p-1 hover:bg-red-600 hover:text-white rounded transition-colors" title="Close App">
              <X size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE ROW */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* SIDEBAR NAVIGATION */}
        <div className="w-56 bg-primary-sage border-r border-sage-dark text-primary-cream/80 flex flex-col justify-between shrink-0 font-sans print:hidden">
          <div className="py-4 space-y-1">
            
            {/* Nav Header */}
            <div className="px-5 py-4 border-b border-sage-light/40 mb-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-accent-clay rounded-lg flex items-center justify-center font-black text-white shrink-0 shadow-md">
                {settings.organizationName ? settings.organizationName.charAt(0).toUpperCase() : "N"}
              </div>
              <div className="overflow-hidden">
                <p className="text-[10px] font-bold text-primary-cream/60 uppercase tracking-wider leading-none">{t.welcome}</p>
                <h4 className="text-white font-extrabold text-[12px] truncate mt-1">{currentUser.name}</h4>
                <span className="inline-block px-1.5 py-0.5 bg-sage-light border border-sage-light/40 text-primary-cream rounded-md text-[8.5px] font-bold uppercase mt-1">
                  {currentUser.role}
                </span>
              </div>
            </div>

            {/* Nav items */}
            {[
              { id: "dashboard", label: t.dashboard, icon: <TrendingUp size={14} /> },
              { id: "beneficiaries", label: t.beneficiaries, icon: <Users size={14} /> },
              { id: "groups", label: t.groups, icon: <Folders size={14} /> },
              { id: "loans", label: t.loans, icon: <Landmark size={14} /> },
              { id: "savings", label: t.savings, icon: <PiggyBank size={14} /> },
              { id: "collections", label: t.collections, icon: <Plus size={14} /> },
              { id: "expenses", label: t.expenses, icon: <Receipt size={14} /> },
              { id: "accounting", label: t.accounting, icon: <BookOpen size={14} /> },
              { id: "reports", label: t.reports, icon: <FileText size={14} /> },
              ...(currentUser.role === "admin" ? [
                { id: "backup", label: t.backup, icon: <Database size={14} /> },
                { id: "settings", label: t.settings, icon: <SettingsIcon size={14} /> }
              ] : [])
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSidebarTab(tab.id)}
                className={`w-[calc(100%-1.5rem)] mx-3 text-left px-4 py-2.5 my-0.5 text-xs font-bold uppercase tracking-wide flex items-center justify-between transition-all rounded-xl cursor-pointer ${
                  sidebarTab === tab.id
                    ? "bg-sage-light text-white shadow-md font-extrabold"
                    : "text-primary-cream/75 hover:bg-sage-light/40 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  {tab.icon}
                  {tab.label}
                </span>
                <ChevronRight size={10} className="opacity-40" />
              </button>
            ))}

          </div>

          {/* Sidebar Footer details */}
          <div className="p-4 bg-sage-dark/50 border-t border-sage-light/30 space-y-4">
            
            {/* Quick Lang and Dark Mode toggle row */}
            <div className="flex justify-between items-center gap-2">
              {/* Dark mode switch */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-1.5 bg-sage-dark border border-sage-light/40 text-primary-cream/80 hover:text-white rounded-lg transition-colors cursor-pointer"
                title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? <Sun size={13} /> : <Moon size={13} />}
              </button>

              {/* Language selection */}
              <div className="flex bg-sage-dark border border-sage-light/40 rounded-lg p-0.5 text-[9px] font-bold">
                <button
                  onClick={() => setLang("en")}
                  className={`px-2 py-0.5 rounded transition-all cursor-pointer ${lang === "en" ? "bg-accent-clay text-white" : "text-primary-cream/50 hover:text-primary-cream"}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLang("bn")}
                  className={`px-2 py-0.5 rounded transition-all cursor-pointer ${lang === "bn" ? "bg-accent-clay text-white" : "text-primary-cream/50 hover:text-primary-cream"}`}
                >
                  বাং
                </button>
              </div>
            </div>

            {/* Logout trigger */}
            <button
              onClick={handleLogout}
              className="w-full py-1.5 bg-[#8E6A46] hover:bg-accent-clay border border-sage-light/30 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-colors uppercase cursor-pointer shadow-sm"
            >
              <LogOut size={13} />
              {t.logout}
            </button>
          </div>
        </div>

        {/* 3. WORKING WORKSPACE CANVAS */}
        <div className="flex-1 flex flex-col overflow-y-auto p-6 md:p-8 space-y-6 print:p-0 print:overflow-visible">
          
          {/* Notifications Panel */}
          {notify && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-semibold print:hidden ${
                notify.type === "success"
                  ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400"
                  : "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-400"
              }`}
            >
              {notify.type === "success" ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
              <p>{notify.text}</p>
            </motion.div>
          )}

          {/* Dynamic Content Switching router */}
          
          {/* ========================================================
              DASHBOARD MODULE (Overview Cards & Charts)
             ======================================================== */}
          {sidebarTab === "dashboard" && (
            <div className="space-y-6 font-sans">
              
              {/* Overdue Loan Warnings Ticker */}
              {loans.some((l) => l.status === "overdue") && (
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-400 p-3 rounded-xl flex items-center gap-3 text-xs font-bold">
                  <ShieldAlert size={16} className="text-amber-500 shrink-0" />
                  <marquee className="font-semibold">{t.reminders}: Members with Overdue Loans need collection field updates immediately.</marquee>
                </div>
              )}

              {/* Bento Grid Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Total Beneficiaries */}
                <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-2xl p-5 shadow-xs relative overflow-hidden">
                  <div className="absolute right-4 bottom-4 text-sage-accent/10"><Users size={50} /></div>
                  <span className="text-[10px] uppercase font-bold text-accent-clay block">{t.beneficiaries}</span>
                  <span className="text-xl font-extrabold text-sage-accent dark:text-dark-text font-mono mt-1 block">
                    {totalBeneficiariesCount}
                  </span>
                  <div className="text-[10px] text-primary-text/60 dark:text-dark-text/60 font-bold mt-1 flex gap-3">
                    <span>{t.male}: {maleCount}</span>
                    <span>{t.female}: {femaleCount}</span>
                  </div>
                </div>

                {/* Total Outstanding Loan */}
                <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-2xl p-5 shadow-xs relative overflow-hidden">
                  <div className="absolute right-4 bottom-4 text-accent-clay/10"><Landmark size={50} /></div>
                  <span className="text-[10px] uppercase font-bold text-accent-clay block">{t.outstanding}</span>
                  <span className="text-xl font-extrabold text-sage-accent dark:text-dark-text font-mono mt-1 block">
                    {settings.currency} {outstandingPortfolio.toLocaleString()}
                  </span>
                  <div className="text-[10px] text-primary-text/60 dark:text-dark-text/60 font-bold mt-1">
                    {t.recovered}: {settings.currency}{totalRecoveredSum.toLocaleString()}
                  </div>
                </div>

                {/* Today's Collection */}
                <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-2xl p-5 shadow-xs relative overflow-hidden">
                  <div className="absolute right-4 bottom-4 text-sage-accent/10"><Plus size={50} /></div>
                  <span className="text-[10px] uppercase font-bold text-accent-clay block">{t.todayCollection}</span>
                  <span className="text-xl font-extrabold text-sage-accent dark:text-dark-text font-mono mt-1 block">
                    {settings.currency} {todayCollectionsSum.toLocaleString()}
                  </span>
                  <div className="text-[10px] text-primary-text/60 dark:text-dark-text/60 font-bold mt-1">
                    {t.monthlyCollection}: {settings.currency}{monthlyCollectionsSum.toLocaleString()}
                  </div>
                </div>

                {/* Active savings member portfolio */}
                <div className="bg-white dark:bg-dark-card border border-border-cream dark:border-dark-border rounded-2xl p-5 shadow-xs relative overflow-hidden">
                  <div className="absolute right-4 bottom-4 text-accent-clay/10"><PiggyBank size={50} /></div>
                  <span className="text-[10px] uppercase font-bold text-accent-clay block">Savings Member counts</span>
                  <span className="text-xl font-extrabold text-sage-accent dark:text-dark-text font-mono mt-1 block">
                    {activeMembersCount}
                  </span>
                  <div className="text-[10px] text-primary-text/60 dark:text-dark-text/60 font-bold mt-1">
                    Inactive counts: {inactiveMembersCount}
                  </div>
                </div>

              </div>

              {/* Dynamic Interactive Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <CustomBarChart data={trendsChartData} currencySymbol={settings.currency} />
                <CustomPieChart data={demographicsChartData} currencySymbol={settings.currency} />
              </div>

            </div>
          )}

          {/* ========================================================
              BENEFICIARY MODULE (Registry Grid)
             ======================================================== */}
          {sidebarTab === "beneficiaries" && (
            <div className="space-y-6">
              
              {/* Header block with search filter */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-xs flex flex-col md:flex-row justify-between items-center gap-4">
                
                {/* Search Bar */}
                <div className="relative w-full md:max-w-md">
                  <input
                    type="text"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-xs pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 dark:bg-slate-950 font-sans"
                  />
                  <Search size={14} className="absolute left-3 top-3 text-slate-400" />
                </div>

                {/* Create trigger */}
                <div className="flex gap-2 w-full md:w-auto">
                  <button
                    onClick={() => {
                      setActiveBeneficiary(undefined);
                      setIsBeneficiaryModalOpen(true);
                    }}
                    className="flex-1 sm:flex-initial py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-all uppercase select-none"
                  >
                    <Plus size={14} />
                    {t.add}
                  </button>
                </div>

              </div>

              {/* Members Listing Table */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto text-xs font-sans font-medium text-slate-700 dark:text-slate-300">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400">
                        <th className="py-3 px-4 font-semibold uppercase">ID</th>
                        <th className="py-3 px-4 font-semibold">Beneficiary Details</th>
                        <th className="py-3 px-4 font-semibold">Contact</th>
                        <th className="py-3 px-4 font-semibold">village / Union</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/40">
                      {filteredBeneficiaries.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold uppercase tracking-wider">No registered beneficiaries matched search</td>
                        </tr>
                      ) : (
                        filteredBeneficiaries.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-950/20">
                            {/* ID */}
                            <td className="py-3 px-4 font-mono font-bold text-slate-400">{b.id}</td>
                            {/* Member Card Details */}
                            <td className="py-3 px-4 flex items-center gap-3">
                              <div className="w-9 h-9 border rounded-full overflow-hidden shrink-0 bg-slate-100 flex items-center justify-center">
                                {b.photo ? (
                                  <img src={b.photo} alt="P" className="w-full h-full object-cover" />
                                ) : (
                                  <Users size={16} className="text-slate-400" />
                                )}
                              </div>
                              <div>
                                <p className="font-extrabold text-slate-800 dark:text-slate-200">{b.name}</p>
                                <p className="text-[10px] text-slate-400">{isBn ? "পিতা/স্বামী:" : "F/H:"} {b.fatherHusbandName}</p>
                              </div>
                            </td>
                            {/* Contact Details */}
                            <td className="py-3 px-4">
                              <p className="font-mono">{b.mobile}</p>
                              <p className="text-[10px] text-slate-400 font-mono">NID: {b.nid || "-"}</p>
                            </td>
                            {/* Address details */}
                            <td className="py-3 px-4">
                              <p>{b.village}</p>
                              <p className="text-[10px] text-slate-400">{b.union || b.district}</p>
                            </td>
                            {/* Status badge */}
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${b.status === "active" ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"}`}>
                                {b.status}
                              </span>
                            </td>
                            {/* Action Buttons */}
                            <td className="py-3 px-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    setDetailsBeneficiary(b);
                                    setIsBeneficiaryDetailsModalOpen(true);
                                  }}
                                  className="p-1.5 bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950/40 rounded-lg transition-colors"
                                  title="View member details"
                                >
                                  <Eye size={13} />
                                </button>
                                <button
                                  onClick={() => {
                                    setPrintRecord({ type: "card", beneficiary: b });
                                  }}
                                  className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg transition-colors"
                                  title="Print Member Card"
                                >
                                  <Printer size={13} />
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveBeneficiary(b);
                                    setIsBeneficiaryModalOpen(true);
                                  }}
                                  className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg transition-colors"
                                  title="Edit member details"
                                >
                                  <Edit size={13} />
                                </button>
                                <button
                                  onClick={() => handleDeleteBeneficiary(b.id)}
                                  className="p-1.5 bg-red-50 dark:bg-red-950/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                                  title="Delete member"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              IGA LOAN MODULE (Disbursement Statements)
             ======================================================== */}
          {sidebarTab === "loans" && (
            <div className="space-y-6">
              
              {/* Trigger panel */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-xs flex justify-between items-center print:hidden">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100">IGA Microcredit Portfolio</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Disburse microfinance capital to active registered NGO members.</p>
                </div>
                <button
                  onClick={() => setIsLoanModalOpen(true)}
                  className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors uppercase tracking-wider select-none"
                >
                  <Plus size={14} />
                  Disburse IGA Loan
                </button>
              </div>

              {/* Active Loans grid list */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto text-xs font-sans font-medium text-slate-700 dark:text-slate-300">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400">
                        <th className="py-3 px-4 font-semibold uppercase">Loan ID</th>
                        <th className="py-3 px-4 font-semibold">Beneficiary Member</th>
                        <th className="py-3 px-4 font-semibold">Sector / Type</th>
                        <th className="py-3 px-4 font-semibold text-right">Principal</th>
                        <th className="py-3 px-4 font-semibold text-center">Installment Amount</th>
                        <th className="py-3 px-4 font-semibold text-center">Paid Progress</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/40">
                      {loans.map((l) => {
                        const b = beneficiaries.find((x) => x.id === l.beneficiaryId);
                        return (
                          <tr key={l.id} className="hover:bg-slate-50/20">
                            <td className="py-3 px-4 font-mono font-bold text-slate-400">{l.id}</td>
                            <td className="py-3 px-4">
                              <p className="font-extrabold text-slate-800 dark:text-slate-200">{b?.name}</p>
                              <p className="text-[10px] text-slate-400">ID: {l.beneficiaryId}</p>
                            </td>
                            <td className="py-3 px-4 text-slate-500 font-semibold">{l.loanType}</td>
                            <td className="py-3 px-4 text-right font-mono font-bold">{settings.currency}{l.loanAmount.toLocaleString()}</td>
                            <td className="py-3 px-4 text-center font-mono font-bold text-slate-700 dark:text-slate-200">
                              {settings.currency}{l.installmentAmount} <span className="text-[9px] text-slate-400 uppercase font-bold block">{l.installmentType}</span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              <p className="font-semibold text-slate-700 dark:text-slate-300">{l.paidInstallments} / {l.totalInstallments}</p>
                              <p className="text-[10px] text-slate-400">Remaining: {l.remainingInstallments}</p>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    if (b) setPrintRecord({ type: "agreement", beneficiary: b, loan: l });
                                  }}
                                  className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg transition-colors"
                                  title="Print Loan Deed Agreement"
                                >
                                  <Printer size={13} />
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveLoan(l);
                                    setIsLoanModalOpen(true);
                                  }}
                                  className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg transition-colors"
                                  title="Edit loan disburse"
                                >
                                  <Edit size={13} />
                                </button>
                                <button
                                  onClick={() => handleDeleteLoan(l.id)}
                                  className="p-1.5 bg-red-50 dark:bg-red-950/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                                  title="Delete loan disburse"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              SAVINGS MODULE (Deposit/Withdrawal Ledger)
             ======================================================== */}
          {sidebarTab === "savings" && (
            <div className="space-y-6">
              
              {/* Trigger */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-xs flex justify-between items-center print:hidden">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100">Member savings deposit ledger</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Record client regular deposit pools and withdrawals.</p>
                </div>
                <button
                  onClick={() => setIsSavingsModalOpen(true)}
                  className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors uppercase select-none"
                >
                  <Plus size={14} />
                  Transact Savings
                </button>
              </div>

              {/* Savings list table */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto text-xs font-sans font-medium text-slate-700 dark:text-slate-300">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400">
                        <th className="py-3 px-4 font-semibold uppercase">Savings Ref</th>
                        <th className="py-3 px-4 font-semibold">Beneficiary Member</th>
                        <th className="py-3 px-4 font-semibold">Trx Date</th>
                        <th className="py-3 px-4 font-semibold">Trx Type</th>
                        <th className="py-3 px-4 font-semibold text-right">Trx Amount</th>
                        <th className="py-3 px-4 font-semibold text-right">Account Balance</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/40">
                      {savingsList.map((s) => {
                        const b = beneficiaries.find((x) => x.id === s.beneficiaryId);
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/20">
                            <td className="py-3 px-4 font-mono font-bold text-slate-400">{s.id}</td>
                            <td className="py-3 px-4">
                              <p className="font-extrabold text-slate-800 dark:text-slate-200">{b?.name}</p>
                              <p className="text-[10px] text-slate-400">ID: {s.beneficiaryId}</p>
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-400">{s.date}</td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${s.type === "deposit" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-500"}`}>
                                {s.type}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-bold">{settings.currency}{s.amount.toLocaleString()}</td>
                            <td className="py-3 px-4 text-right font-mono font-extrabold text-indigo-600">{settings.currency}{s.currentBalance.toLocaleString()}</td>
                            <td className="py-3 px-4 text-right flex justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedSavingsToEdit(s);
                                  setIsSavingsModalOpen(true);
                                }}
                                className="p-1.5 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                                title="Edit savings receipt"
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                onClick={() => {
                                  if (b) setPrintRecord({ type: "receipt", beneficiary: b, savings: s });
                                }}
                                className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                                title="Print savings receipt"
                              >
                                <Printer size={13} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              COLLECTIONS MODULE (Repayments audit logs)
             ======================================================== */}
          {sidebarTab === "collections" && (
            <div className="space-y-6">
              
              {/* Trigger */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-xs flex justify-between items-center print:hidden">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100">Loan installment collection log</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Collect scheduled cash installments and generate receipts.</p>
                </div>
                <button
                  onClick={() => setIsCollectionModalOpen(true)}
                  className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors uppercase select-none"
                >
                  <Plus size={14} />
                  Receive installment
                </button>
              </div>

              {/* Collections table */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto text-xs font-sans font-medium text-slate-700 dark:text-slate-300">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400">
                        <th className="py-3 px-4 font-semibold uppercase">Receipt No</th>
                        <th className="py-3 px-4 font-semibold">Beneficiary Member</th>
                        <th className="py-3 px-4 font-semibold">Loan Ref</th>
                        <th className="py-3 px-4 font-semibold">Collection Date</th>
                        <th className="py-3 px-4 font-semibold text-center">Installment No</th>
                        <th className="py-3 px-4 font-semibold text-right">Amount Paid</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/40">
                      {collectionsList.map((c) => {
                        const b = beneficiaries.find((x) => x.id === c.beneficiaryId);
                        return (
                          <tr key={c.id} className="hover:bg-slate-50/20">
                            <td className="py-3 px-4 font-mono font-bold text-slate-400">{c.receiptNo}</td>
                            <td className="py-3 px-4 font-extrabold text-slate-800 dark:text-slate-200">{b?.name}</td>
                            <td className="py-3 px-4 font-mono text-slate-400">{c.loanId}</td>
                            <td className="py-3 px-4 font-mono text-slate-400">{c.date}</td>
                            <td className="py-3 px-4 text-center font-bold">{c.installmentNo}</td>
                            <td className="py-3 px-4 text-right font-mono font-bold text-slate-800 dark:text-slate-200">
                              {settings.currency}{c.amountPaid.toLocaleString()}
                              {c.penaltyAmount > 0 && <span className="text-[10px] text-red-500 block font-semibold">+ penalty: {settings.currency}{c.penaltyAmount}</span>}
                            </td>
                            <td className="py-3 px-4 text-right flex justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedCollectionToEdit(c);
                                  setIsCollectionModalOpen(true);
                                }}
                                className="p-1.5 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                                title="Edit collection receipt"
                              >
                                <Edit size={13} />
                              </button>
                              <button
                                onClick={() => {
                                  if (b) setPrintRecord({ type: "receipt", beneficiary: b, collection: c });
                                }}
                                className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                                title="Print collection receipt"
                              >
                                <Printer size={13} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              EXPENSES MODULE (Expenditures list)
             ======================================================== */}
          {sidebarTab === "expenses" && (
            <div className="space-y-6">
              
              {/* Trigger panel */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-5 shadow-xs flex justify-between items-center print:hidden">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100">Operational Expenditures</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Record office salaries, rentals, travel vouchers, and miscellaneous costs.</p>
                </div>
                <button
                  onClick={() => setIsExpenseModalOpen(true)}
                  className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors uppercase select-none"
                >
                  <Plus size={14} />
                  Record Expense
                </button>
              </div>

              {/* Expenditures Grid */}
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto text-xs font-sans font-medium text-slate-700 dark:text-slate-300">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 text-slate-400">
                        <th className="py-3 px-4 font-semibold uppercase">Expense Ref</th>
                        <th className="py-3 px-4 font-semibold">Expense Head</th>
                        <th className="py-3 px-4 font-semibold">Trx Date</th>
                        <th className="py-3 px-4 font-semibold">Particulars</th>
                        <th className="py-3 px-4 font-semibold text-right">Amount</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/40">
                      {expensesList.map((e) => (
                        <tr key={e.id} className="hover:bg-slate-50/20">
                          <td className="py-3 px-4 font-mono font-bold text-slate-400">{e.id}</td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 rounded-md font-bold text-[10px]">
                              {e.head}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-400">{e.date}</td>
                          <td className="py-3 px-4 text-slate-500">{e.remarks}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-red-600">{settings.currency}{e.amount.toLocaleString()}</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => handleDeleteExpense(e.id)}
                              className="p-1.5 bg-red-50 dark:bg-red-950/20 text-red-500 hover:bg-red-100 rounded-lg transition-colors"
                              title="Delete Expense entry"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              ACCOUNTING MODULE (Extracted Sub-View)
             ======================================================== */}
          {sidebarTab === "accounting" && (
            <AccountingView settings={settings} lang={lang} />
          )}

          {/* ========================================================
              REPORTS GENERATOR MODULE (Extracted Sub-View)
             ======================================================== */}
          {sidebarTab === "reports" && (
            <ReportsView
              beneficiaries={beneficiaries}
              loans={loans}
              savings={savingsList}
              collections={collectionsList}
              expenses={expensesList}
              settings={settings}
              lang={lang}
            />
          )}

          {/* ========================================================
              SYSTEM BACKUP MODULE (Extracted Sub-View)
             ======================================================== */}
          {sidebarTab === "backup" && (
            <SystemBackupView settings={settings} lang={lang} />
          )}

          {/* ========================================================
              ORGANIZATION SETTINGS MODULE (Control Board)
             ======================================================== */}
          {sidebarTab === "settings" && (
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs max-w-3xl mx-auto space-y-6 font-sans">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-slate-800 dark:text-slate-100">Organization Settings</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Customize corporate brand titles, contact addresses, and currencies.</p>
              </div>

              <form onSubmit={handleSaveSettings} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                
                {/* Org Name */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="font-semibold text-slate-600 dark:text-slate-400">Organization Name *</label>
                  <input
                    type="text"
                    required
                    value={orgNameForm}
                    onChange={(e) => setOrgNameForm(e.target.value)}
                    className="px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden dark:bg-slate-950"
                  />
                </div>

                {/* Address */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="font-semibold text-slate-600 dark:text-slate-400">Office Physical Address</label>
                  <input
                    type="text"
                    value={orgAddressForm}
                    onChange={(e) => setOrgAddressForm(e.target.value)}
                    className="px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden dark:bg-slate-950"
                  />
                </div>

                {/* Phone */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-600 dark:text-slate-400">Corporate Phone</label>
                  <input
                    type="text"
                    value={orgPhoneForm}
                    onChange={(e) => setOrgPhoneForm(e.target.value)}
                    className="px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden dark:bg-slate-950 font-mono"
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-600 dark:text-slate-400">Official Email</label>
                  <input
                    type="email"
                    value={orgEmailForm}
                    onChange={(e) => setOrgEmailForm(e.target.value)}
                    className="px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden dark:bg-slate-950"
                  />
                </div>

                {/* Currency Symbol */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-600 dark:text-slate-400">Currency Symbol</label>
                  <input
                    type="text"
                    value={orgCurrencyForm}
                    onChange={(e) => setOrgCurrencyForm(e.target.value)}
                    className="px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-hidden dark:bg-slate-950 font-semibold"
                  />
                </div>

                {/* Footer Save button */}
                <div className="sm:col-span-2 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    type="submit"
                    className="py-2 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg uppercase tracking-wider shadow-md transition-colors"
                  >
                    Save configuration
                  </button>
                </div>

              </form>
            </div>
          )}

        </div>
      </div>

      {/* ========================================================
          MODAL VIEWS DECLARATIONS
         ======================================================== */}
      
      {/* 1. BENEFICIARY REGISTRATION MODAL */}
      <BeneficiaryModal
        isOpen={isBeneficiaryModalOpen}
        onClose={() => {
          setIsBeneficiaryModalOpen(false);
          setActiveBeneficiary(undefined);
        }}
        onSave={handleSaveBeneficiary}
        onDelete={handleDeleteBeneficiary}
        beneficiary={activeBeneficiary}
        settings={settings}
        lang={lang}
      />

      {/* 1.1 BENEFICIARY DETAILS MODAL */}
      {detailsBeneficiary && (
        <BeneficiaryDetailsModal
          isOpen={isBeneficiaryDetailsModalOpen}
          onClose={() => {
            setIsBeneficiaryDetailsModalOpen(false);
            setDetailsBeneficiary(undefined);
          }}
          beneficiary={detailsBeneficiary}
          loans={loans}
          savingsList={savingsList}
          collectionsList={collectionsList}
          settings={settings}
          lang={lang}
          onPrintCard={(b) => {
            setPrintRecord({ type: "card", beneficiary: b });
          }}
          onEditSavings={(s) => {
            setSelectedSavingsToEdit(s);
            setIsSavingsModalOpen(true);
            setIsBeneficiaryDetailsModalOpen(false);
          }}
          onPrintSavings={(s) => {
            setPrintRecord({ type: "receipt", beneficiary: detailsBeneficiary, savings: s });
          }}
        />
      )}

      {/* 2. LOAN DISBURSEMENT MODAL */}
      <LoanModal
        isOpen={isLoanModalOpen}
        onClose={() => {
          setIsLoanModalOpen(false);
          setActiveLoan(undefined);
        }}
        onSave={handleSaveLoan}
        onDelete={handleDeleteLoan}
        loan={activeLoan}
        beneficiaries={beneficiaries}
        settings={settings}
        lang={lang}
      />

      {/* 3. SAVINGS TRANSACTION MODAL */}
      <SavingsModal
        isOpen={isSavingsModalOpen}
        onClose={() => {
          setIsSavingsModalOpen(false);
          setSelectedSavingsToEdit(null);
        }}
        onSave={handleSaveSavings}
        onDelete={handleDeleteSavings}
        savings={selectedSavingsToEdit || undefined}
        beneficiaries={beneficiaries}
        savingsList={savingsList}
        settings={settings}
        lang={lang}
      />

      {/* 4. COLLECTION TRANSACTION MODAL */}
      <CollectionModal
        isOpen={isCollectionModalOpen}
        onClose={() => {
          setIsCollectionModalOpen(false);
          setSelectedCollectionToEdit(null);
        }}
        onSave={handleSaveCollection}
        onDelete={handleDeleteCollection}
        collection={selectedCollectionToEdit || undefined}
        loans={loans}
        beneficiaries={beneficiaries}
        settings={settings}
        lang={lang}
      />

      {/* 5. EXPENSE LOGGER MODAL */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSave={handleSaveExpense}
        settings={settings}
        lang={lang}
      />

      {/* ========================================================
          A4 PAPER PRINTING PREVIEW MODALS OVERLAY (OFFLINE RECEIPTS)
         ======================================================== */}
      {printRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-8 overflow-y-auto font-sans text-xs print:bg-white print:p-0 print:absolute">
          
          {/* Action Header bar inside print preview */}
          <div className="max-w-2xl sm:max-w-3xl w-full mx-auto bg-slate-950 border border-slate-800 p-4 rounded-xl flex justify-between items-center mb-6 shadow-2xl print:hidden">
            <span className="font-bold text-slate-300 uppercase tracking-widest text-[10px]">
              🖨 Printable Document Preview
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="py-1.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold uppercase tracking-wider transition-colors shadow-md"
              >
                Trigger Printer
              </button>
              <button
                onClick={() => setPrintRecord(null)}
                className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold uppercase tracking-wider transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>

          {/* Sheet Canvas paper */}
          <div className="flex-1 flex justify-center items-center p-2 bg-slate-800/25 border-4 border-dashed border-slate-800 rounded-2xl max-w-3xl w-full mx-auto print:border-none print:bg-white print:p-0 print:w-auto">
            <div className="w-full bg-white rounded-lg shadow-2xl overflow-hidden print:shadow-none">
              
              {printRecord.type === "receipt" && (
                <OfficialReceiptPrint
                  settings={settings}
                  beneficiary={printRecord.beneficiary}
                  collection={printRecord.collection}
                  savings={printRecord.savings}
                  loan={printRecord.loan}
                  lang={lang}
                />
              )}

              {printRecord.type === "agreement" && printRecord.loan && (
                <LoanAgreementPrint
                  settings={settings}
                  beneficiary={printRecord.beneficiary}
                  loan={printRecord.loan}
                  lang={lang}
                />
              )}

              {printRecord.type === "card" && (
                <div className="py-12 bg-slate-100 flex items-center justify-center print:bg-white print:py-0">
                  <MemberCardPrint
                    settings={settings}
                    beneficiary={printRecord.beneficiary}
                    lang={lang}
                  />
                </div>
              )}

            </div>
          </div>

          {/* Quick print helper footer instruction */}
          <p className="text-center text-slate-500 text-[10px] uppercase tracking-wider mt-6 print:hidden">
            Tip: Set your margins to "None" in the Chrome print dialog for ideal paper alignment.
          </p>
        </div>
      )}

      {/* Custom Deletion Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-sm shadow-2xl border border-border-cream dark:border-dark-border p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-red-600 dark:text-red-400">
              {isBn ? "সদস্য মুছে ফেলার নিশ্চিতকরণ" : "Confirm Member Deletion"}
            </h3>
            <p className="text-xs text-primary-text/70 dark:text-dark-text/70">
              {isBn 
                ? "আপনি কি নিশ্চিত যে এই সদস্যকে মুছে ফেলতে চান? এই কাজটি আর পূর্বাবস্থায় ফিরিয়ে আনা যাবে না।" 
                : "Are you sure you want to delete this beneficiary member? This action cannot be undone."}
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 text-primary-text/60 hover:bg-primary-cream/40 dark:text-dark-text/60 dark:hover:bg-dark-bg/60 rounded-lg text-xs font-bold cursor-pointer"
              >
                {isBn ? "বাতিল" : "Cancel"}
              </button>
              <button
                onClick={async () => {
                  const id = deleteConfirmId;
                  setDeleteConfirmId(null);
                  await executeDeleteBeneficiary(id);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-extrabold cursor-pointer"
              >
                {isBn ? "হ্যাঁ, মুছে ফেলুন" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Loan Deletion Confirmation Modal */}
      {deleteConfirmLoanId && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-sm shadow-2xl border border-border-cream dark:border-dark-border p-6 space-y-4">
            <h3 className="text-sm font-extrabold text-red-600 dark:text-red-400">
              {isBn ? "ঋণ মুছে ফেলার নিশ্চিতকরণ" : "Confirm Loan Deletion"}
            </h3>
            <p className="text-xs text-primary-text/70 dark:text-dark-text/70">
              {isBn 
                ? "আপনি কি নিশ্চিত যে এই ঋণের বিতরণ রেকর্ডটি মুছে ফেলতে চান? এই কাজটি আর পূর্বাবস্থায় ফিরিয়ে আনা যাবে না এবং সমস্ত সম্পর্কিত হিসাব উল্টে যাবে।" 
                : "Are you sure you want to delete this loan disbursement record? This action cannot be undone and related journal entries will be reversed."}
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setDeleteConfirmLoanId(null)}
                className="px-4 py-2 text-primary-text/60 hover:bg-primary-cream/40 dark:text-dark-text/60 dark:hover:bg-dark-bg/60 rounded-lg text-xs font-bold cursor-pointer"
              >
                {isBn ? "বাতিল" : "Cancel"}
              </button>
              <button
                onClick={async () => {
                  const id = deleteConfirmLoanId;
                  setDeleteConfirmLoanId(null);
                  await executeDeleteLoan(id);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-extrabold cursor-pointer"
              >
                {isBn ? "হ্যাঁ, মুছে ফেলুন" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
