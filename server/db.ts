import fs from "fs";
import path from "path";

// Define the Database Schema Types
export interface User {
  id: string;
  username: string;
  passwordHash: string; // salted/hashed representation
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
  currency: string; // e.g., "৳" (BDT) or "$"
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
  id: string; // Auto-generated e.g., BEN-0001
  name: string;
  fatherHusbandName: string;
  motherName: string;
  gender: "Male" | "Female" | "Other";
  dob: string;
  nid: string;
  birthCertificate: string;
  mobile: string;
  altMobile: string;
  photo: string; // base64 or URL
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
  qrCode: string; // Generated string for scanning
  barcode: string; // Generated barcode content
  groupId?: string;
}

export interface Loan {
  id: string; // Auto e.g., LOAN-0001
  beneficiaryId: string;
  loanType: string; // e.g. "Agriculture", "Poultry", "Small Business"
  loanAmount: number;
  interestRate: number; // e.g. 10 (for 10% flat)
  serviceCharge: number; // e.g. 2 (for 2% flat)
  disbursementDate: string;
  installmentType: "weekly" | "monthly";
  installmentAmount: number;
  totalInstallments: number;
  paidInstallments: number;
  remainingInstallments: number;
  dueAmount: number; // calculated principal+interest due but not paid
  status: "running" | "paid" | "overdue";
  remarks: string;
}

export interface Savings {
  id: string; // Auto e.g., SAV-0001
  beneficiaryId: string;
  date: string;
  type: "deposit" | "withdraw";
  amount: number;
  currentBalance: number; // snapshot
  remarks: string;
}

export interface Collection {
  id: string; // Auto e.g., REC-0001 (Receipt Number)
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
  id: string; // Auto e.g., EXP-0001
  head: string; // "Salaries" | "Office Rent" | "Utilities" | "Stationery" | "Travel"
  amount: number;
  date: string;
  remarks: string;
}

// Double-Entry Accounting Journal Entry
export interface JournalEntry {
  id: string; // JE-0001
  date: string;
  description: string;
  type: "disbursement" | "collection" | "savings_deposit" | "savings_withdraw" | "expense" | "general";
  debitAccount: string;  // Account code/name
  creditAccount: string; // Account code/name
  amount: number;
}

export interface DatabaseState {
  users: User[];
  settings: Settings;
  groups: Group[];
  beneficiaries: Beneficiary[];
  loans: Loan[];
  savings: Savings[];
  collections: Collection[];
  expenses: Expense[];
  journalEntries: JournalEntry[];
  backupLogs: { date: string; filePath: string; trigger: string }[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "ngo_database.json");

// Default initial state
const defaultState: DatabaseState = {
  users: [
    {
      id: "USR-0001",
      username: "admin",
      passwordHash: "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918", // "admin123" SHA-256
      role: "admin",
      name: "Abu Zafar",
      email: "mabuzafar.111@gmail.com",
      status: "active",
    },
    {
      id: "USR-0002",
      username: "user",
      passwordHash: "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8", // "password" SHA-256
      role: "user",
      name: "Kamil Hasan",
      email: "user@ngo-iga.org",
      status: "active",
    }
  ],
  settings: {
    organizationName: "Asha Microfinance & IGA Development NGO",
    logoUrl: "",
    address: "House 24, Road 4, Sector 10, Uttara, Dhaka, Bangladesh",
    phone: "+880 1712-345678",
    email: "info@asha-iga-ngo.org",
    currency: "৳",
    language: "en"
  },
  groups: [
    {
      id: "GRP-0001",
      name: "Kalyan Somity",
      code: "KLY-01",
      meetingDay: "Sunday",
      branch: "Uttara",
      status: "active",
      remarks: "Morning shift regular meeting"
    },
    {
      id: "GRP-0002",
      name: "Ekata Mahila Somity",
      code: "EKT-02",
      meetingDay: "Wednesday",
      branch: "Badda",
      status: "active",
      remarks: "Tailoring focused group"
    }
  ],
  beneficiaries: [
    {
      id: "BEN-0001",
      name: "Rahima Begum",
      fatherHusbandName: "Md. Abdul Latif",
      motherName: "Fatema Khatun",
      gender: "Female",
      dob: "1985-04-12",
      nid: "19852691512345678",
      birthCertificate: "",
      mobile: "01711223344",
      altMobile: "01911223344",
      photo: "",
      village: "Dhanbari",
      union: "Beraid",
      upazila: "Badda",
      district: "Dhaka",
      occupation: "Tailoring",
      education: "SSC",
      maritalStatus: "Married",
      familyMembers: 4,
      monthlyIncome: 8500,
      joiningDate: "2025-01-10",
      status: "active",
      remarks: "Highly dedicated group leader",
      qrCode: "BEN-0001:Rahima Begum:01711223344",
      barcode: "BEN0001",
      groupId: "GRP-0002"
    },
    {
      id: "BEN-0002",
      name: "Md. Sofiqul Islam",
      fatherHusbandName: "Late Korim Uddin",
      motherName: "Sufia Begum",
      gender: "Male",
      dob: "1990-08-22",
      nid: "19902691587654321",
      birthCertificate: "",
      mobile: "01811223344",
      altMobile: "",
      photo: "",
      village: "Kamarpara",
      union: "Harirampur",
      upazila: "Turag",
      district: "Dhaka",
      occupation: "Poultry Farming",
      education: "Class 8",
      maritalStatus: "Married",
      familyMembers: 5,
      monthlyIncome: 12000,
      joiningDate: "2025-02-15",
      status: "active",
      remarks: "Setting up poultry farm with loan",
      qrCode: "BEN-0002:Md. Sofiqul Islam:01811223344",
      barcode: "BEN0002",
      groupId: "GRP-0001"
    },
    {
      id: "BEN-0003",
      name: "Anwara Begum",
      fatherHusbandName: "Md. Belal Hossain",
      motherName: "Amena Khatun",
      gender: "Female",
      dob: "1978-11-05",
      nid: "19782691511223344",
      birthCertificate: "",
      mobile: "01511223344",
      altMobile: "01611223344",
      photo: "",
      village: "Sutia",
      union: "Kaichail",
      upazila: "Nagarkanda",
      district: "Faridpur",
      occupation: "Cattle Rearing",
      education: "Under Literacy Program",
      maritalStatus: "Married",
      familyMembers: 6,
      monthlyIncome: 6500,
      joiningDate: "2025-03-01",
      status: "active",
      remarks: "Regular saver",
      qrCode: "BEN-0003:Anwara Begum:01511223344",
      barcode: "BEN0003",
      groupId: "GRP-0002"
    }
  ],
  loans: [
    {
      id: "LOAN-0001",
      beneficiaryId: "BEN-0001",
      loanType: "Tailoring Equipment",
      loanAmount: 20000,
      interestRate: 10,
      serviceCharge: 2,
      disbursementDate: "2025-02-01",
      installmentType: "weekly",
      installmentAmount: 500,
      totalInstallments: 44,
      paidInstallments: 10,
      remainingInstallments: 34,
      dueAmount: 0,
      status: "running",
      remarks: "Purchased sewing machine & cloths"
    },
    {
      id: "LOAN-0002",
      beneficiaryId: "BEN-0002",
      loanType: "Poultry Farming",
      loanAmount: 50000,
      interestRate: 10,
      serviceCharge: 2,
      disbursementDate: "2025-03-10",
      installmentType: "monthly",
      installmentAmount: 5500,
      totalInstallments: 10,
      paidInstallments: 2,
      remainingInstallments: 8,
      dueAmount: 0,
      status: "running",
      remarks: "Bought 200 layer chicks"
    }
  ],
  savings: [
    {
      id: "SAV-0001",
      beneficiaryId: "BEN-0001",
      date: "2025-01-10",
      type: "deposit",
      amount: 500,
      currentBalance: 500,
      remarks: "Opening savings deposit"
    },
    {
      id: "SAV-0002",
      beneficiaryId: "BEN-0001",
      date: "2025-02-10",
      type: "deposit",
      amount: 200,
      currentBalance: 700,
      remarks: "Monthly regular savings"
    },
    {
      id: "SAV-0003",
      beneficiaryId: "BEN-0002",
      date: "2025-02-15",
      type: "deposit",
      amount: 1000,
      currentBalance: 1000,
      remarks: "Opening savings deposit"
    },
    {
      id: "SAV-0004",
      beneficiaryId: "BEN-0003",
      date: "2025-03-01",
      type: "deposit",
      amount: 500,
      currentBalance: 500,
      remarks: "Regular deposit"
    }
  ],
  collections: [
    {
      id: "REC-0001",
      loanId: "LOAN-0001",
      beneficiaryId: "BEN-0001",
      date: "2025-02-08",
      amountPaid: 500,
      penaltyAmount: 0,
      installmentNo: 1,
      receiptNo: "REC-0001",
      remarks: "Installment #1 paid on time"
    },
    {
      id: "REC-0002",
      loanId: "LOAN-0001",
      beneficiaryId: "BEN-0001",
      date: "2025-02-15",
      amountPaid: 500,
      penaltyAmount: 0,
      installmentNo: 2,
      receiptNo: "REC-0002",
      remarks: "Installment #2 paid"
    },
    {
      id: "REC-0003",
      loanId: "LOAN-0002",
      beneficiaryId: "BEN-0002",
      date: "2025-04-10",
      amountPaid: 5500,
      penaltyAmount: 0,
      installmentNo: 1,
      receiptNo: "REC-0003",
      remarks: "Monthly installment paid"
    }
  ],
  expenses: [
    {
      id: "EXP-0001",
      head: "Office Rent",
      amount: 5000,
      date: "2025-01-05",
      remarks: "Badda branch office rent"
    },
    {
      id: "EXP-0002",
      head: "Utilities & Stationery",
      amount: 1200,
      date: "2025-01-15",
      remarks: "Electricity bill and register books"
    }
  ],
  journalEntries: [
    // Opening balance equity vs cash
    {
      id: "JE-0001",
      date: "2025-01-01",
      description: "Initial Capital Injection",
      type: "general",
      debitAccount: "101 Cash & Bank",
      creditAccount: "202 Capital Fund (Equity)",
      amount: 500000
    },
    // Office Rent Expense
    {
      id: "JE-0002",
      date: "2025-01-05",
      description: "Paid Office Rent for January",
      type: "expense",
      debitAccount: "502 Office Rent",
      creditAccount: "101 Cash & Bank",
      amount: 5000
    },
    // Rahima Begum Savings Opening
    {
      id: "JE-0003",
      date: "2025-01-10",
      description: "Savings Deposit - Rahima Begum",
      type: "savings_deposit",
      debitAccount: "101 Cash & Bank",
      creditAccount: "201 Beneficiary Savings (Payable)",
      amount: 500
    },
    // Expense #2
    {
      id: "JE-0004",
      date: "2025-01-15",
      description: "Utilities & Stationery Payment",
      type: "expense",
      debitAccount: "503 Utilities & Stationery",
      creditAccount: "101 Cash & Bank",
      amount: 1200
    },
    // Loan #1 Disbursed
    {
      id: "JE-0005",
      date: "2025-02-01",
      description: "Loan Disbursed - Rahima Begum (Tailoring)",
      type: "disbursement",
      debitAccount: "102 Loan Portfolio (Receivable)",
      creditAccount: "101 Cash & Bank",
      amount: 20000
    },
    // Service charge deducted at source or received
    {
      id: "JE-0006",
      date: "2025-02-01",
      description: "Service Charge Collected - Loan #LOAN-0001",
      type: "disbursement",
      debitAccount: "101 Cash & Bank",
      creditAccount: "402 Service Charge Income",
      amount: 400 // 2% of 20000
    },
    // Collection #1
    {
      id: "JE-0007",
      date: "2025-02-08",
      description: "Loan Installment Collection #1 - Rahima Begum",
      type: "collection",
      debitAccount: "101 Cash & Bank",
      creditAccount: "102 Loan Portfolio (Receivable)",
      amount: 500
    },
    // Savings deposit #2
    {
      id: "JE-0008",
      date: "2025-02-10",
      description: "Savings Deposit - Rahima Begum",
      type: "savings_deposit",
      debitAccount: "101 Cash & Bank",
      creditAccount: "201 Beneficiary Savings (Payable)",
      amount: 200
    }
  ],
  backupLogs: []
};

// Initialize DB File and Directory
export function initDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2), "utf8");
    console.log("Database initialized with sample data at", DB_FILE);
  } else {
    // Basic migration/safety check
    try {
      const current = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
      let changed = false;
      // Ensure all top-level keys exist
      for (const key of Object.keys(defaultState)) {
        if (!(key in current)) {
          (current as any)[key] = (defaultState as any)[key];
          changed = true;
        }
      }
      if (changed) {
        fs.writeFileSync(DB_FILE, JSON.stringify(current, null, 2), "utf8");
      }
    } catch (e) {
      console.error("Corrupted database, resetting...", e);
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2), "utf8");
    }
  }
}

// Low-level helper to read database state
export function readDB(): DatabaseState {
  initDB();
  try {
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database, restoring defaults", error);
    return defaultState;
  }
}

// Low-level helper to write database state safely with sync lock
export function writeDB(state: DatabaseState) {
  initDB();
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf8");
}

// ----------------------------------------------------
// TRANSACTION & RECOVERY MODULE (Accounting Rules)
// ----------------------------------------------------

/**
 * Creates double-entry journal records on any transaction
 */
export function addJournalEntry(
  description: string,
  type: JournalEntry["type"],
  debitAccount: string,
  creditAccount: string,
  amount: number,
  date: string = new Date().toISOString().split("T")[0]
): JournalEntry {
  const state = readDB();
  const nextId = `JE-${String(state.journalEntries.length + 1).padStart(4, "0")}`;
  const entry: JournalEntry = {
    id: nextId,
    date,
    description,
    type,
    debitAccount,
    creditAccount,
    amount
  };
  state.journalEntries.push(entry);
  writeDB(state);
  return entry;
}

// ----------------------------------------------------
// BENEFICIARY ACTIONS
// ----------------------------------------------------
export function getBeneficiaries(): Beneficiary[] {
  return readDB().beneficiaries;
}

export function createBeneficiary(b: Omit<Beneficiary, "id" | "qrCode" | "barcode">): Beneficiary {
  const state = readDB();
  const nextNum = state.beneficiaries.length + 1;
  const id = `BEN-${String(nextNum).padStart(4, "0")}`;
  
  const beneficiary: Beneficiary = {
    ...b,
    id,
    qrCode: `${id}:${b.name}:${b.mobile}`,
    barcode: id.replace("-", "")
  };
  
  state.beneficiaries.push(beneficiary);
  writeDB(state);
  return beneficiary;
}

export function updateBeneficiary(id: string, updates: Partial<Beneficiary>): Beneficiary {
  const state = readDB();
  const index = state.beneficiaries.findIndex((b) => b.id === id);
  if (index === -1) throw new Error("Beneficiary not found");
  
  const updated = { ...state.beneficiaries[index], ...updates };
  // Keep QR/Barcode in sync if name or mobile changed
  if (updates.name || updates.mobile) {
    updated.qrCode = `${id}:${updated.name}:${updated.mobile}`;
  }
  
  state.beneficiaries[index] = updated;
  writeDB(state);
  return updated;
}

export function deleteBeneficiary(id: string) {
  const state = readDB();
  // Check for active loans or savings
  const hasLoans = state.loans.some((l) => l.beneficiaryId === id && l.status !== "paid");
  const savingsBalance = state.savings
    .filter((s) => s.beneficiaryId === id)
    .reduce((sum, s) => sum + (s.type === "deposit" ? s.amount : -s.amount), 0);
    
  if (hasLoans) {
    throw new Error("Cannot delete beneficiary with active, unpaid loans.");
  }
  if (savingsBalance > 0) {
    throw new Error(`Cannot delete beneficiary. Clear active savings balance first (Current: ৳${savingsBalance}).`);
  }
  
  state.beneficiaries = state.beneficiaries.filter((b) => b.id !== id);
  // Clean up any remaining records
  state.savings = state.savings.filter((s) => s.beneficiaryId !== id);
  state.loans = state.loans.filter((l) => l.beneficiaryId !== id);
  state.collections = state.collections.filter((c) => c.beneficiaryId !== id);
  
  writeDB(state);
}

// ----------------------------------------------------
// GROUP ACTIONS
// ----------------------------------------------------
export function getGroups(): Group[] {
  const state = readDB();
  if (!state.groups) {
    state.groups = [];
  }
  return state.groups;
}

export function createGroup(g: Omit<Group, "id">): Group {
  const state = readDB();
  if (!state.groups) {
    state.groups = [];
  }
  const nextNum = state.groups.length + 1;
  const id = `GRP-${String(nextNum).padStart(4, "0")}`;
  const group: Group = {
    ...g,
    id
  };
  state.groups.push(group);
  writeDB(state);
  return group;
}

export function updateGroup(id: string, updates: Partial<Group>): Group {
  const state = readDB();
  if (!state.groups) {
    state.groups = [];
  }
  const index = state.groups.findIndex((g) => g.id === id);
  if (index === -1) throw new Error("Group not found");
  const updated = { ...state.groups[index], ...updates };
  state.groups[index] = updated;
  writeDB(state);
  return updated;
}

export function deleteGroup(id: string) {
  const state = readDB();
  if (!state.groups) {
    state.groups = [];
  }
  // Check if any beneficiary belongs to this group
  const hasMembers = state.beneficiaries.some((b) => b.groupId === id);
  if (hasMembers) {
    throw new Error("Cannot delete group because it has active members. Move them to another group first.");
  }
  state.groups = state.groups.filter((g) => g.id !== id);
  writeDB(state);
}

// ----------------------------------------------------
// LOAN ACTIONS (Disbursement and Installments)
// ----------------------------------------------------
export function getLoans(): Loan[] {
  return readDB().loans;
}

export function createLoan(l: Omit<Loan, "id" | "paidInstallments" | "remainingInstallments" | "dueAmount" | "status">): Loan {
  const state = readDB();
  const nextNum = state.loans.length + 1;
  const id = `LOAN-${String(nextNum).padStart(4, "0")}`;
  
  // A standard flat rate calculation
  // Outstanding Due = LoanAmount * (1 + Rate / 100) + ServiceCharge
  const interestAmount = (l.loanAmount * l.interestRate) / 100;
  const serviceChargeAmount = (l.loanAmount * l.serviceCharge) / 100;
  
  const loan: Loan = {
    ...l,
    id,
    paidInstallments: 0,
    remainingInstallments: l.totalInstallments,
    dueAmount: 0, // initially on track, no overdue dues
    status: "running"
  };
  
  // Find beneficiary name
  const b = state.beneficiaries.find((x) => x.id === l.beneficiaryId);
  const bName = b ? b.name : "Beneficiary";

  state.loans.push(loan);
  writeDB(state);
  
  // Relational Accounting triggers:
  // 1. Debit Loan Portfolio (Receivable)
  // 2. Credit Cash
  addJournalEntry(
    `Disbursement of Loan ${id} - ${bName}`,
    "disbursement",
    "102 Loan Portfolio (Receivable)",
    "101 Cash & Bank",
    l.loanAmount,
    l.disbursementDate
  );
  
  // 3. Record Service Charge Income if > 0
  if (serviceChargeAmount > 0) {
    addJournalEntry(
      `Service Charge Collected for Loan ${id}`,
      "disbursement",
      "101 Cash & Bank",
      "402 Service Charge Income",
      serviceChargeAmount,
      l.disbursementDate
    );
  }

  return loan;
}

export function updateLoan(id: string, updates: Partial<Loan>): Loan {
  const state = readDB();
  const index = state.loans.findIndex((l) => l.id === id);
  if (index === -1) throw new Error("Loan not found");
  
  const original = state.loans[index];
  
  // Check if there are any collections recorded for this loan.
  const hasCollections = state.collections.some((c) => c.loanId === id);
  
  // If financial parameters are being changed and the loan already has collections, throw an error.
  if (hasCollections) {
    const isFinancialChanged = 
      (updates.loanAmount !== undefined && updates.loanAmount !== original.loanAmount) ||
      (updates.interestRate !== undefined && updates.interestRate !== original.interestRate) ||
      (updates.serviceCharge !== undefined && updates.serviceCharge !== original.serviceCharge) ||
      (updates.totalInstallments !== undefined && updates.totalInstallments !== original.totalInstallments) ||
      (updates.installmentType !== undefined && updates.installmentType !== original.installmentType) ||
      (updates.installmentAmount !== undefined && updates.installmentAmount !== original.installmentAmount);
      
    if (isFinancialChanged) {
      throw new Error("Cannot edit financial parameters of a loan that has recorded collections. Delete or adjust the installment payments first.");
    }
  }

  // Update loan record
  const updated = { ...original, ...updates };
  // recalculate remaining installments etc if we changed totalInstallments and there are no collections
  if (!hasCollections && updates.totalInstallments !== undefined) {
    updated.remainingInstallments = updates.totalInstallments;
  }
  
  state.loans[index] = updated;
  
  // Adjust journal entries if there are no collections and financial parameters changed.
  if (!hasCollections) {
    // 1. Remove old journal entries that belong to this loan
    state.journalEntries = state.journalEntries.filter(
      (je) => !je.description.includes(`Loan ${id}`) && !je.description.includes(`Loan #${id}`)
    );
    
    // 2. Add new journal entries with updated values
    const serviceChargeAmount = (updated.loanAmount * updated.serviceCharge) / 100;
    
    const b = state.beneficiaries.find((x) => x.id === updated.beneficiaryId);
    const bName = b ? b.name : "Beneficiary";
    
    const nextJEId1 = `JE-${String(state.journalEntries.length + 1).padStart(4, "0")}`;
    state.journalEntries.push({
      id: nextJEId1,
      date: updated.disbursementDate,
      description: `Disbursement of Loan ${id} - ${bName}`,
      type: "disbursement",
      debitAccount: "102 Loan Portfolio (Receivable)",
      creditAccount: "101 Cash & Bank",
      amount: updated.loanAmount
    });
    
    if (serviceChargeAmount > 0) {
      const nextJEId2 = `JE-${String(state.journalEntries.length + 2).padStart(4, "0")}`;
      state.journalEntries.push({
        id: nextJEId2,
        date: updated.disbursementDate,
        description: `Service Charge Collected for Loan ${id}`,
        type: "disbursement",
        debitAccount: "101 Cash & Bank",
        creditAccount: "402 Service Charge Income",
        amount: serviceChargeAmount
      });
    }
  }
  
  writeDB(state);
  return updated;
}

export function deleteLoan(id: string) {
  const state = readDB();
  const hasCollections = state.collections.some((c) => c.loanId === id);
  if (hasCollections) {
    throw new Error("Cannot delete a loan that has recorded collections. Please delete the associated installment collection receipts first.");
  }
  
  // Filter out this loan
  state.loans = state.loans.filter((l) => l.id !== id);
  
  // Filter out corresponding journal entries
  state.journalEntries = state.journalEntries.filter(
    (je) => !je.description.includes(`Loan ${id}`) && !je.description.includes(`Loan #${id}`)
  );
  
  writeDB(state);
}

// ----------------------------------------------------
// SAVINGS ACTIONS
// ----------------------------------------------------
export function getSavings(): Savings[] {
  return readDB().savings;
}

export function transactSavings(s: Omit<Savings, "id" | "currentBalance">): Savings {
  const state = readDB();
  const nextNum = state.savings.length + 1;
  const id = `SAV-${String(nextNum).padStart(4, "0")}`;
  
  // Calculate current savings balance of this member
  const currentBal = state.savings
    .filter((x) => x.beneficiaryId === s.beneficiaryId)
    .reduce((sum, item) => sum + (item.type === "deposit" ? item.amount : -item.amount), 0);
    
  if (s.type === "withdraw" && currentBal < s.amount) {
    throw new Error(`Insufficient savings balance. Current balance is ৳${currentBal}`);
  }
  
  const newBal = s.type === "deposit" ? currentBal + s.amount : currentBal - s.amount;
  const record: Savings = {
    ...s,
    id,
    currentBalance: newBal
  };
  
  state.savings.push(record);
  writeDB(state);
  
  // Find beneficiary name
  const b = state.beneficiaries.find((x) => x.id === s.beneficiaryId);
  const bName = b ? b.name : "Beneficiary";

  // Accounting journals
  if (s.type === "deposit") {
    addJournalEntry(
      `Savings Deposit - ${bName} (Rec: ${id})`,
      "savings_deposit",
      "101 Cash & Bank",
      "201 Beneficiary Savings (Payable)",
      s.amount,
      s.date
    );
  } else {
    addJournalEntry(
      `Savings Withdrawal - ${bName} (Rec: ${id})`,
      "savings_withdraw",
      "201 Beneficiary Savings (Payable)",
      "101 Cash & Bank",
      s.amount,
      s.date
    );
  }
  
  return record;
}

export function recalculateSavingsBalances(state: any, beneficiaryId: string) {
  let balance = 0;
  for (const s of state.savings) {
    if (s.beneficiaryId === beneficiaryId) {
      if (s.type === "deposit") {
        balance += s.amount;
      } else {
        balance -= s.amount;
      }
      if (balance < 0) {
        throw new Error(`Insufficient savings balance. Recalculation would result in a negative balance (৳${balance}) for beneficiary ${beneficiaryId}.`);
      }
      s.currentBalance = balance;
    }
  }
}

export function updateSavings(id: string, updates: Partial<Savings>): Savings {
  const state = readDB();
  const index = state.savings.findIndex((s) => s.id === id);
  if (index === -1) throw new Error("Savings record not found");

  const original = { ...state.savings[index] };
  const updated = { ...original, ...updates };

  // Temporarily update in state to validate
  state.savings[index] = updated;

  try {
    recalculateSavingsBalances(state, original.beneficiaryId);
    if (original.beneficiaryId !== updated.beneficiaryId) {
      recalculateSavingsBalances(state, updated.beneficiaryId);
    }
  } catch (err) {
    // Rollback and throw
    state.savings[index] = original;
    throw err;
  }

  // Remove old journal entries associated with this savings ID
  state.journalEntries = state.journalEntries.filter(
    (je) => !je.description.includes(`(Rec: ${id})`)
  );

  // Add new journal entry
  const b = state.beneficiaries.find((x) => x.id === updated.beneficiaryId);
  const bName = b ? b.name : "Beneficiary";

  const nextJEId = `JE-${String(state.journalEntries.length + 1).padStart(4, "0")}`;
  if (updated.type === "deposit") {
    state.journalEntries.push({
      id: nextJEId,
      date: updated.date,
      description: `Savings Deposit - ${bName} (Rec: ${updated.id})`,
      type: "savings_deposit",
      debitAccount: "101 Cash & Bank",
      creditAccount: "201 Beneficiary Savings (Payable)",
      amount: updated.amount
    });
  } else {
    state.journalEntries.push({
      id: nextJEId,
      date: updated.date,
      description: `Savings Withdrawal - ${bName} (Rec: ${updated.id})`,
      type: "savings_withdraw",
      debitAccount: "201 Beneficiary Savings (Payable)",
      creditAccount: "101 Cash & Bank",
      amount: updated.amount
    });
  }

  writeDB(state);
  return updated;
}

export function deleteSavings(id: string) {
  const state = readDB();
  const index = state.savings.findIndex((s) => s.id === id);
  if (index === -1) throw new Error("Savings record not found");

  const original = state.savings[index];

  // Temporarily remove to validate
  state.savings.splice(index, 1);

  try {
    recalculateSavingsBalances(state, original.beneficiaryId);
  } catch (err) {
    // Rollback and throw
    state.savings.splice(index, 0, original);
    throw err;
  }

  // Remove corresponding journal entries
  state.journalEntries = state.journalEntries.filter(
    (je) => !je.description.includes(`(Rec: ${id})`)
  );

  writeDB(state);
}

// ----------------------------------------------------
// COLLECTION / INSTALLMENT ACTIONS
// ----------------------------------------------------
export function getCollections(): Collection[] {
  return readDB().collections;
}

export function receiveCollection(c: Omit<Collection, "id" | "receiptNo">): Collection {
  const state = readDB();
  const nextNum = state.collections.length + 1;
  const receiptNo = `REC-${String(nextNum).padStart(4, "0")}`;
  
  const loan = state.loans.find((l) => l.id === c.loanId);
  if (!loan) throw new Error("Loan matching this collection not found");
  
  const collection: Collection = {
    ...c,
    id: receiptNo,
    receiptNo
  };
  
  // Update Loan repayment parameters
  loan.paidInstallments += 1;
  loan.remainingInstallments = Math.max(0, loan.totalInstallments - loan.paidInstallments);
  
  // Calculate total repaid so far
  const totalRepaidAmount = state.collections
    .filter((col) => col.loanId === loan.id)
    .reduce((sum, col) => sum + col.amountPaid, 0) + c.amountPaid;
    
  const interestOnLoan = (loan.loanAmount * loan.interestRate) / 100;
  const totalLoanDues = loan.loanAmount + interestOnLoan;
  
  loan.dueAmount = Math.max(0, totalLoanDues - totalRepaidAmount);
  
  if (totalRepaidAmount >= totalLoanDues) {
    loan.status = "paid";
  } else {
    loan.status = "running";
  }
  
  state.collections.push(collection);
  writeDB(state);
  
  // Double-entry split accounting journal:
  // Flat rate split: every installment splits proportionally between Principal repayment and Interest income
  const totalCollectible = loan.loanAmount + interestOnLoan;
  const principalShare = (loan.loanAmount / totalCollectible) * c.amountPaid;
  const interestShare = (interestOnLoan / totalCollectible) * c.amountPaid;
  
  const b = state.beneficiaries.find((x) => x.id === c.beneficiaryId);
  const bName = b ? b.name : "Beneficiary";

  // Debit Cash
  addJournalEntry(
    `Loan Installment Recv #${c.installmentNo} - ${bName} (Loan: ${loan.id})`,
    "collection",
    "101 Cash & Bank",
    "102 Loan Portfolio (Receivable)",
    principalShare,
    c.date
  );
  
  // Credit Interest Income
  if (interestShare > 0) {
    addJournalEntry(
      `Interest Component Recv #${c.installmentNo} - ${bName}`,
      "collection",
      "101 Cash & Bank",
      "401 Interest Income",
      interestShare,
      c.date
    );
  }
  
  // Penalty Fees received if any
  if (c.penaltyAmount > 0) {
    addJournalEntry(
      `Penalty Fee Received - Loan #${loan.id}`,
      "collection",
      "101 Cash & Bank",
      "401 Interest Income", // Or define another miscellaneous fee account
      c.penaltyAmount,
      c.date
    );
  }
  
  return collection;
}

export function recalculateLoanParameters(state: any, loanId: string) {
  const loan = state.loans.find((l: any) => l.id === loanId);
  if (!loan) return;
  
  const collections = state.collections.filter((c: any) => c.loanId === loanId);
  loan.paidInstallments = collections.length;
  loan.remainingInstallments = Math.max(0, loan.totalInstallments - loan.paidInstallments);
  
  const totalRepaidAmount = collections.reduce((sum: number, col: any) => sum + col.amountPaid, 0);
  const interestOnLoan = (loan.loanAmount * loan.interestRate) / 100;
  const totalLoanDues = loan.loanAmount + interestOnLoan;
  
  loan.dueAmount = Math.max(0, totalLoanDues - totalRepaidAmount);
  
  if (totalRepaidAmount >= totalLoanDues) {
    loan.status = "paid";
  } else {
    loan.status = "running";
  }
}

export function updateCollection(id: string, updates: Partial<Collection>): Collection {
  const state = readDB();
  const index = state.collections.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Collection not found");
  
  const original = { ...state.collections[index] };
  const updated = { ...original, ...updates };
  
  // Update in state
  state.collections[index] = updated;
  
  // Find loan
  const loan = state.loans.find((l) => l.id === updated.loanId);
  if (!loan) throw new Error("Loan matching this collection not found");
  
  // Recalculate loan repayment parameters
  const oldLoanId = original.loanId;
  const newLoanId = updated.loanId;
  
  recalculateLoanParameters(state, oldLoanId);
  if (oldLoanId !== newLoanId) {
    recalculateLoanParameters(state, newLoanId);
  }
  
  // Update accounting journal entries
  // Remove old journal entries associated with this collection
  state.journalEntries = state.journalEntries.filter(
    (je) => !je.description.includes(`Recv #${original.installmentNo}`) && 
            !je.description.includes(`Recv #${updated.installmentNo}`) &&
            !je.description.includes(`Penalty Fee Received - Loan #${original.loanId}`) &&
            !je.description.includes(`Penalty Fee Received - Loan #${updated.loanId}`) &&
            !je.description.includes(`Recv #${original.id}`) &&
            !je.description.includes(`Recv #${updated.id}`) &&
            !je.description.includes(`(Loan: ${original.loanId})`) &&
            !je.description.includes(`(Loan: ${updated.loanId})`)
  );
  
  // Re-add journal entries with the new updated collection details
  const interestOnLoan = (loan.loanAmount * loan.interestRate) / 100;
  const totalCollectible = loan.loanAmount + interestOnLoan;
  const principalShare = (loan.loanAmount / totalCollectible) * updated.amountPaid;
  const interestShare = (interestOnLoan / totalCollectible) * updated.amountPaid;
  
  const b = state.beneficiaries.find((x) => x.id === updated.beneficiaryId);
  const bName = b ? b.name : "Beneficiary";
  
  const nextJEId1 = `JE-${String(state.journalEntries.length + 1).padStart(4, "0")}`;
  state.journalEntries.push({
    id: nextJEId1,
    date: updated.date,
    description: `Loan Installment Recv #${updated.installmentNo} - ${bName} (Loan: ${loan.id})`,
    type: "collection",
    debitAccount: "101 Cash & Bank",
    creditAccount: "102 Loan Portfolio (Receivable)",
    amount: principalShare
  });
  
  if (interestShare > 0) {
    const nextJEId2 = `JE-${String(state.journalEntries.length + 2).padStart(4, "0")}`;
    state.journalEntries.push({
      id: nextJEId2,
      date: updated.date,
      description: `Interest Component Recv #${updated.installmentNo} - ${bName}`,
      type: "collection",
      debitAccount: "101 Cash & Bank",
      creditAccount: "401 Interest Income",
      amount: interestShare
    });
  }
  
  if (updated.penaltyAmount > 0) {
    const nextJEId3 = `JE-${String(state.journalEntries.length + 3).padStart(4, "0")}`;
    state.journalEntries.push({
      id: nextJEId3,
      date: updated.date,
      description: `Penalty Fee Received - Loan #${loan.id}`,
      type: "collection",
      debitAccount: "101 Cash & Bank",
      creditAccount: "401 Interest Income",
      amount: updated.penaltyAmount
    });
  }
  
  writeDB(state);
  return updated;
}

export function deleteCollection(id: string) {
  const state = readDB();
  const index = state.collections.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Collection not found");
  
  const original = state.collections[index];
  
  // Remove collection from state
  state.collections.splice(index, 1);
  
  // Recalculate old loan parameters
  recalculateLoanParameters(state, original.loanId);
  
  // Remove corresponding journal entries
  state.journalEntries = state.journalEntries.filter(
    (je) => !je.description.includes(`Recv #${original.installmentNo}`) && 
            !je.description.includes(`Penalty Fee Received - Loan #${original.loanId}`) &&
            !je.description.includes(`(Loan: ${original.loanId})`)
  );
  
  writeDB(state);
}

// ----------------------------------------------------
// EXPENSE ACTIONS
// ----------------------------------------------------
export function getExpenses(): Expense[] {
  return readDB().expenses;
}

export function createExpense(e: Omit<Expense, "id">): Expense {
  const state = readDB();
  const nextNum = state.expenses.length + 1;
  const id = `EXP-${String(nextNum).padStart(4, "0")}`;
  
  const expense: Expense = {
    ...e,
    id
  };
  
  state.expenses.push(expense);
  writeDB(state);
  
  // Map expense heads to specific ledger accounts
  let accountName = "504 Miscellaneous Expenses";
  if (e.head === "Salaries") accountName = "501 Salaries";
  else if (e.head === "Office Rent") accountName = "502 Office Rent";
  else if (e.head === "Utilities" || e.head === "Stationery") accountName = "503 Utilities & Stationery";
  
  // Debit Expense, Credit Cash
  addJournalEntry(
    `Expense: ${e.head} - ${e.remarks || "No remarks"}`,
    "expense",
    accountName,
    "101 Cash & Bank",
    e.amount,
    e.date
  );
  
  return expense;
}

export function deleteExpense(id: string) {
  const state = readDB();
  const expense = state.expenses.find((e) => e.id === id);
  if (!expense) throw new Error("Expense record not found");
  
  // We should reverse the journal entry or delete it
  state.expenses = state.expenses.filter((e) => e.id !== id);
  
  // Simple journal reverse
  let accountName = "504 Miscellaneous Expenses";
  if (expense.head === "Salaries") accountName = "501 Salaries";
  else if (expense.head === "Office Rent") accountName = "502 Office Rent";
  else if (expense.head === "Utilities" || expense.head === "Stationery") accountName = "503 Utilities & Stationery";
  
  addJournalEntry(
    `REVERSAL: Expense deletion - ${expense.head}`,
    "general",
    "101 Cash & Bank",
    accountName,
    expense.amount,
    new Date().toISOString().split("T")[0]
  );
  
  writeDB(state);
}

// ----------------------------------------------------
// BACKUP MODULE (JSON database copies)
// ----------------------------------------------------
export function triggerBackup(triggerType: string = "manual"): { success: boolean; date: string; filePath: string } {
  initDB();
  const state = readDB();
  const dateStr = new Date().toISOString().replace(/[:.]/g, "-");
  const backupFolder = path.join(DATA_DIR, "backups");
  
  if (!fs.existsSync(backupFolder)) {
    fs.mkdirSync(backupFolder, { recursive: true });
  }
  
  const backupFileName = `ngo_database_backup_${dateStr}.json`;
  const backupFilePath = path.join(backupFolder, backupFileName);
  
  fs.copyFileSync(DB_FILE, backupFilePath);
  
  // Add log to db state
  const relativePath = path.join("data", "backups", backupFileName);
  state.backupLogs.push({
    date: new Date().toISOString(),
    filePath: relativePath,
    trigger: triggerType
  });
  
  writeDB(state);
  
  return {
    success: true,
    date: new Date().toISOString(),
    filePath: relativePath
  };
}

export function restoreBackup(backupRelativePath: string): { success: boolean } {
  const fullPath = path.join(process.cwd(), backupRelativePath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Backup file does not exist at path: ${fullPath}`);
  }
  
  // Read first to validate JSON format
  const content = fs.readFileSync(fullPath, "utf8");
  const parsed = JSON.parse(content);
  
  if (!parsed.users || !parsed.settings || !parsed.beneficiaries) {
    throw new Error("Invalid backup database schema. Missing essential collections.");
  }
  
  // Copy to active DB file
  fs.writeFileSync(DB_FILE, content, "utf8");
  return { success: true };
}

// ----------------------------------------------------
// FINANCIAL & ACCOUNTING CALCULATORS
// ----------------------------------------------------

export interface TrialBalanceRow {
  accountName: string;
  debit: number;
  credit: number;
}

export function generateTrialBalance(): TrialBalanceRow[] {
  const state = readDB();
  const ledgerBalances: Record<string, number> = {};
  
  // Initialize ledger accounts
  const accounts = [
    "101 Cash & Bank",
    "102 Loan Portfolio (Receivable)",
    "201 Beneficiary Savings (Payable)",
    "202 Capital Fund (Equity)",
    "401 Interest Income",
    "402 Service Charge Income",
    "501 Salaries",
    "502 Office Rent",
    "503 Utilities & Stationery",
    "504 Miscellaneous Expenses"
  ];
  
  accounts.forEach((acc) => { ledgerBalances[acc] = 0; });
  
  // Run through all journal entries
  state.journalEntries.forEach((entry) => {
    // Assets & Expenses increase with Debits
    // Liabilities, Equity, & Revenues increase with Credits
    
    // Process Debits
    if (entry.debitAccount in ledgerBalances) {
      ledgerBalances[entry.debitAccount] += entry.amount;
    } else {
      ledgerBalances[entry.debitAccount] = entry.amount;
    }
    
    // Process Credits
    if (entry.creditAccount in ledgerBalances) {
      ledgerBalances[entry.creditAccount] -= entry.amount;
    } else {
      ledgerBalances[entry.creditAccount] = -entry.amount;
    }
  });
  
  return Object.keys(ledgerBalances).map((acc) => {
    const bal = ledgerBalances[acc];
    
    // Determine standard side
    const isAssetOrExpense = acc.startsWith("1") || acc.startsWith("5");
    
    let debit = 0;
    let credit = 0;
    
    if (isAssetOrExpense) {
      if (bal >= 0) debit = bal;
      else credit = Math.abs(bal);
    } else {
      if (bal <= 0) credit = Math.abs(bal);
      else debit = bal;
    }
    
    return {
      accountName: acc,
      debit,
      credit
    };
  });
}

export function generateIncomeStatement() {
  const state = readDB();
  let interestIncome = 0;
  let serviceChargeIncome = 0;
  let salaries = 0;
  let officeRent = 0;
  let utilities = 0;
  let misc = 0;
  
  state.journalEntries.forEach((entry) => {
    // Accrue based on destination ledger account
    if (entry.creditAccount === "401 Interest Income") interestIncome += entry.amount;
    if (entry.creditAccount === "402 Service Charge Income") serviceChargeIncome += entry.amount;
    
    if (entry.debitAccount === "501 Salaries") salaries += entry.amount;
    if (entry.debitAccount === "502 Office Rent") officeRent += entry.amount;
    if (entry.debitAccount === "503 Utilities & Stationery") utilities += entry.amount;
    if (entry.debitAccount === "504 Miscellaneous Expenses") misc += entry.amount;
  });
  
  const totalRevenue = interestIncome + serviceChargeIncome;
  const totalExpense = salaries + officeRent + utilities + misc;
  const netIncome = totalRevenue - totalExpense;
  
  return {
    interestIncome,
    serviceChargeIncome,
    totalRevenue,
    salaries,
    officeRent,
    utilities,
    misc,
    totalExpense,
    netIncome
  };
}

export function generateBalanceSheet() {
  const state = readDB();
  const trial = generateTrialBalance();
  const incState = generateIncomeStatement();
  
  // Group Assets, Liabilities, Equity
  let cash = 0;
  let loanPortfolio = 0;
  let savingsPayable = 0;
  let capitalFund = 0;
  
  trial.forEach((row) => {
    if (row.accountName === "101 Cash & Bank") cash = row.debit - row.credit;
    if (row.accountName === "102 Loan Portfolio (Receivable)") loanPortfolio = row.debit - row.credit;
    if (row.accountName === "201 Beneficiary Savings (Payable)") savingsPayable = row.credit - row.debit;
    if (row.accountName === "202 Capital Fund (Equity)") capitalFund = row.credit - row.debit;
  });
  
  const retainedEarnings = incState.netIncome; // Simply net income for the period
  const totalAssets = cash + loanPortfolio;
  const totalLiabilities = savingsPayable;
  const totalEquity = capitalFund + retainedEarnings;
  
  return {
    cash,
    loanPortfolio,
    totalAssets,
    savingsPayable,
    totalLiabilities,
    capitalFund,
    retainedEarnings,
    totalEquity,
    totalLiabilitiesAndEquity: totalLiabilities + totalEquity
  };
}
