// Shared Application Types

export interface User {
  id: string;
  username: string;
  role: "admin" | "user";
  name: string;
  email: string;
  status: "active" | "inactive";
}

export interface Settings {
  organizationName: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  language: "bn" | "en";
}

export interface Group {
  id: string;
  name: string;
  code: string;
  meetingDay: string;
  branch: string;
  status: "active" | "inactive";
  remarks?: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  fatherHusbandName: string;
  motherName: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  nid: string;
  birthCertificate: string;
  mobile: string;
  altMobile: string;
  photo: string; // base64 photo
  village: string;
  union: string;
  upazila: string;
  district: string;
  occupation: string;
  education: string;
  maritalStatus: string;
  familyMembers: number;
  monthlyIncome: number;
  joiningDate: string;
  status: "active" | "inactive";
  remarks: string;
  qrCode: string;
  barcode: string;
  groupId?: string;
}

export interface Loan {
  id: string;
  beneficiaryId: string;
  loanType: string;
  loanAmount: number;
  interestRate: number; // e.g. 10 (10%)
  serviceCharge: number; // e.g. 2 (2%)
  disbursementDate: string;
  installmentType: "weekly" | "monthly";
  installmentAmount: number;
  totalInstallments: number;
  paidInstallments: number;
  remainingInstallments: number;
  dueAmount: number;
  status: "running" | "paid" | "overdue";
  remarks: string;
}

export interface Savings {
  id: string;
  beneficiaryId: string;
  date: string;
  type: "deposit" | "withdraw";
  amount: number;
  currentBalance: number;
  remarks: string;
}

export interface Collection {
  id: string;
  loanId: string;
  beneficiaryId: string;
  date: string;
  amountPaid: number;
  penaltyAmount: number;
  installmentNo: number;
  receiptNo: string;
  remarks: string;
}

export interface Expense {
  id: string;
  head: string;
  amount: number;
  date: string;
  remarks: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  type: "disbursement" | "collection" | "savings_deposit" | "savings_withdraw" | "expense" | "general";
  debitAccount: string;
  creditAccount: string;
  amount: number;
}

export interface TrialBalanceRow {
  accountName: string;
  debit: number;
  credit: number;
}

export interface BackupLog {
  date: string;
  filePath: string;
  trigger: string;
}

// Language Translations Map for complete system support
export const TRANSLATIONS = {
  en: {
    dashboard: "Dashboard",
    beneficiaries: "Beneficiaries",
    loans: "IGA Loans",
    savings: "Savings",
    collections: "Collections",
    expenses: "Expenses",
    accounting: "Accounting",
    reports: "Reports",
    backup: "Backup & Restore",
    settings: "Settings",
    groups: "Groups / Somities",
    group: "Group",
    allGroups: "All Groups",
    meetingDay: "Meeting Day",
    groupCode: "Group Code",
    branch: "Branch",
    groupName: "Group Name",
    language: "Language",
    logout: "Log Out",
    welcome: "Welcome",
    search: "Search",
    filter: "Filter",
    add: "Add New",
    edit: "Edit",
    delete: "Delete",
    save: "Save",
    cancel: "Cancel",
    print: "Print",
    exportExcel: "Export Excel",
    exportPDF: "Export PDF",
    status: "Status",
    remarks: "Remarks",
    id: "ID",
    name: "Name",
    mobile: "Mobile",
    nid: "National ID",
    gender: "Gender",
    amount: "Amount",
    date: "Date",
    total: "Total",
    male: "Male",
    female: "Female",
    other: "Other",
    outstanding: "Outstanding",
    recovered: "Recovered",
    todayCollection: "Today's Collection",
    monthlyCollection: "Monthly Collection",
    active: "Active",
    inactive: "Inactive",
    activeMembers: "Active Members",
    inactiveMembers: "Inactive Members",
    loanDetails: "Loan Details",
    interestRate: "Interest Rate",
    serviceCharge: "Service Charge",
    disbursementDate: "Disbursement Date",
    installmentType: "Repayment Type",
    installmentAmount: "Installment Amount",
    installments: "Installments",
    paidInstallments: "Paid",
    remainingInstallments: "Remaining",
    dueAmount: "Due Amount",
    weekly: "Weekly",
    monthly: "Monthly",
    savingsDeposit: "Deposit",
    savingsWithdraw: "Withdraw",
    currentBalance: "Current Balance",
    savingsStatement: "Savings Statement",
    receiveInstallment: "Receive Installment",
    paymentHistory: "Payment History",
    receiptNo: "Receipt No",
    penalty: "Penalty",
    expenseHead: "Expense Head",
    expenseReport: "Expense Report",
    cashBook: "Cash Book",
    trialBalance: "Trial Balance",
    balanceSheet: "Balance Sheet",
    incomeStatement: "Income Statement",
    ledger: "Ledger",
    journal: "Journal Entries",
    organizationName: "Organization Name",
    address: "Address",
    phone: "Phone",
    email: "Email",
    currency: "Currency",
    userManagement: "User Management",
    oneClickBackup: "One-Click Backup",
    restoreBackup: "Restore Backup",
    autoBackup: "Automatic Daily Backup",
    databaseStatus: "Database Engine",
    photoCapture: "Camera Capture",
    barcode: "Barcode",
    qrCode: "QR Code",
    overdue: "Overdue",
    running: "Running",
    paid: "Paid",
    repaymentHistory: "Repayment History",
    receipt: "Official Receipt",
    agreement: "Loan Agreement",
    memberCard: "Beneficiary Card",
    fatherHusbandName: "Father/Husband Name",
    motherName: "Mother's Name",
    dob: "Date of Birth",
    birthCertificate: "Birth Certificate",
    altMobile: "Alternative Mobile",
    village: "Village",
    union: "Union",
    upazila: "Upazila",
    district: "District",
    occupation: "Occupation",
    education: "Education",
    maritalStatus: "Marital Status",
    familyMembers: "Family Members",
    monthlyIncome: "Monthly Income",
    joiningDate: "Joining Date",
    photo: "Photo",
    takePhoto: "Take Photo",
    capture: "Capture",
    stopCamera: "Stop Camera",
    orUpload: "Or Upload File",
    searchByNid: "Search by NID",
    searchByMobile: "Search by Mobile",
    searchById: "Search by ID",
    reminders: "Loan Due Reminders",
    allDistricts: "All Districts",
    allUnions: "All Unions",
    searchPlaceholder: "Search Beneficiary by Name, Mobile, NID or ID...",
    noOverdueLoans: "No Overdue Loans found.",
    systemLogs: "System logs show normal offline sync state.",
    backupSaved: "Backup successfully created and verified.",
    restoreSuccess: "System database successfully restored from backup.",
    savingRecord: "Savings transaction recorded successfully.",
    collectionRecord: "Loan collection transaction processed and receipt generated.",
    expenseRecord: "Expense recorded successfully.",
    ledgerCredit: "Credit",
    ledgerDebit: "Debit",
    asset: "Asset",
    liability: "Liability",
    equity: "Equity",
    revenue: "Revenue",
    expense: "Expense",
    netIncome: "Net Income"
  },
  bn: {
    dashboard: "ড্যাশবোর্ড",
    beneficiaries: "সুবিধাভোগী",
    loans: "আইজিএ ঋণ",
    savings: "সঞ্চয়",
    collections: "কিস্তি আদায়",
    expenses: "খরচসমূহ",
    accounting: "হিসাবরক্ষণ",
    reports: "প্রতিবেদনসমূহ",
    backup: "ব্যাকআপ ও রিস্টোর",
    settings: "সেটিংস",
    groups: "গ্রুপ / সমিতি",
    group: "সমিতি (গ্রুপ)",
    allGroups: "সব সমিতি",
    meetingDay: "মিটিংয়ের দিন",
    groupCode: "সমিতি কোড",
    branch: "শাখা",
    groupName: "সমিতির নাম",
    language: "ভাষা",
    logout: "লগ আউট",
    welcome: "স্বাগতম",
    search: "অনুসন্ধান",
    filter: "ফিল্টার",
    add: "নতুন যোগ করুন",
    edit: "সম্পাদনা",
    delete: "মুছুন",
    save: "সংরক্ষণ",
    cancel: "বাতিল",
    print: "প্রিন্ট",
    exportExcel: "এক্সেল এক্সপোর্ট",
    exportPDF: "পিডিএফ এক্সপোর্ট",
    status: "অবস্থা",
    remarks: "মন্তব্য",
    id: "আইডি",
    name: "নাম",
    mobile: "মোবাইল",
    nid: "জাতীয় পরিচয়পত্র",
    gender: "লিঙ্গ",
    amount: "পরিমাণ",
    date: "তারিখ",
    total: "মোট",
    male: "পুরুষ",
    female: "নারী",
    other: "অন্যান্য",
    outstanding: "বকেয়া ঋণ স্থিতি",
    recovered: "আদায়কৃত ঋণ",
    todayCollection: "আজকের আদায়",
    monthlyCollection: "চলতি মাসের আদায়",
    active: "সক্রিয়",
    inactive: "নিষ্ক্রিয়",
    activeMembers: "সক্রিয় সদস্য",
    inactiveMembers: "নিষ্ক্রিয় সদস্য",
    loanDetails: "ঋণের বিবরণ",
    interestRate: "সুদের হার",
    serviceCharge: "সার্ভিস চার্জ",
    disbursementDate: "বিতরণের তারিখ",
    installmentType: "কিস্তির ধরন",
    installmentAmount: "কিস্তির পরিমাণ",
    installments: "কিস্তি সংখ্যা",
    paidInstallments: "পরিশোধিত",
    remainingInstallments: "অবশিষ্ট",
    dueAmount: "অনাদায়ী পরিমাণ",
    weekly: "সাপ্তাহিক",
    monthly: "মাসিক",
    savingsDeposit: "সঞ্চয় জমা",
    savingsWithdraw: "সঞ্চয় উত্তোলন",
    currentBalance: "বর্তমান ব্যালেন্স",
    savingsStatement: "সঞ্চয় বিবরণী",
    receiveInstallment: "কিস্তি গ্রহণ",
    paymentHistory: "পেমেন্ট ইতিহাস",
    receiptNo: "রসিদ নং",
    penalty: "জরিমানা",
    expenseHead: "খরচের খাত",
    expenseReport: "ব্যয় প্রতিবেদন",
    cashBook: "ক্যাশ বুক",
    trialBalance: "রেওয়ামিল",
    balanceSheet: "উদ্বৃত্ত পত্র (ব্যালেন্স শিট)",
    incomeStatement: "আয়-ব্যয় বিবরণী",
    ledger: "খতিয়ান",
    journal: "জাবেদা দাখিলা",
    organizationName: "সংস্থার নাম",
    address: "ঠিকানা",
    phone: "ফোন",
    email: "ইমেইল",
    currency: "মুদ্রা",
    userManagement: "ব্যবহারকারী ব্যবস্থাপনা",
    oneClickBackup: "ওয়ান-ক্লিক ব্যাকআপ",
    restoreBackup: "ব্যাকআপ রিস্টোর",
    autoBackup: "স্বয়ংক্রিয় দৈনিক ব্যাকআপ",
    databaseStatus: "ডাটাবেজ ইঞ্জিন",
    photoCapture: "ক্যামেরায় ছবি",
    barcode: "বারকোড",
    qrCode: "কিউআর কোড",
    overdue: "মেয়াদোত্তীর্ণ",
    running: "চলমান",
    paid: "পরিশোধিত",
    repaymentHistory: "পরিশোধের ইতিহাস",
    receipt: "অফিসিয়াল রসিদ",
    agreement: "ঋণ চুক্তিপত্র",
    memberCard: "সুবিধাভোগী কার্ড",
    fatherHusbandName: "পিতা/স্বামীর নাম",
    motherName: "মাতার নাম",
    dob: "জন্ম তারিখ",
    birthCertificate: "জন্ম নিবন্ধন",
    altMobile: "বিকল্প মোবাইল",
    village: "গ্রাম",
    union: "ইউনিয়ন",
    upazila: "উপজেলা",
    district: "জেলা",
    occupation: "পেশা",
    education: "শিক্ষাগত যোগ্যতা",
    maritalStatus: "বৈবাহিক অবস্থা",
    familyMembers: "পরিবারের সদস্য",
    monthlyIncome: "মাসিক আয়",
    joiningDate: "যোগদানের তারিখ",
    photo: "ছবি",
    takePhoto: "ছবি তুলুন",
    capture: "ক্যাপচার",
    stopCamera: "ক্যামেরা বন্ধ করুন",
    orUpload: "অথবা ফাইল আপলোড",
    searchByNid: "এনআইডি দিয়ে খুঁজুন",
    searchByMobile: "মোবাইল দিয়ে খুঁজুন",
    searchById: "আইডি দিয়ে খুঁজুন",
    reminders: "ঋণ খেলাপি সতর্কতা",
    allDistricts: "সব জেলা",
    allUnions: "সব ইউনিয়ন",
    searchPlaceholder: "নাম, মোবাইল, জাতীয় পরিচয়পত্র বা আইডি দিয়ে খুঁজুন...",
    noOverdueLoans: "কোন মেয়াদোত্তীর্ণ ঋণ পাওয়া যায়নি।",
    systemLogs: "সিস্টেম লগ স্বাভাবিক অফলাইন সিঙ্ক অবস্থা দেখাচ্ছে।",
    backupSaved: "ব্যাকআপ সফলভাবে তৈরি এবং যাচাই করা হয়েছে।",
    restoreSuccess: "ব্যাকআপ থেকে সিস্টেম ডাটাবেজ সফলভাবে রিস্টোর করা হয়েছে।",
    savingRecord: "সঞ্চয় লেনদেন সফলভাবে রেকর্ড করা হয়েছে।",
    collectionRecord: "ঋণ আদায় লেনদেন সফল হয়েছে এবং রসিদ তৈরি হয়েছে।",
    expenseRecord: "ব্যয় বিবরণ সফলভাবে রেকর্ড করা হয়েছে।",
    ledgerCredit: "ক্রেডিট",
    ledgerDebit: "ডেবিট",
    asset: "সম্পদ",
    liability: "দায়",
    equity: "ইকুইটি",
    revenue: "রাজস্ব",
    expense: "ব্যয়",
    netIncome: "নিট মুনাফা"
  }
};
