import express from "express";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import {
  readDB,
  writeDB,
  getBeneficiaries,
  createBeneficiary,
  updateBeneficiary,
  deleteBeneficiary,
  getLoans,
  createLoan,
  updateLoan,
  deleteLoan,
  getSavings,
  transactSavings,
  updateSavings,
  deleteSavings,
  getCollections,
  receiveCollection,
  updateCollection,
  deleteCollection,
  getExpenses,
  createExpense,
  deleteExpense,
  triggerBackup,
  restoreBackup,
  generateTrialBalance,
  generateIncomeStatement,
  generateBalanceSheet,
  initDB,
  getGroups,
  createGroup,
  updateGroup,
  deleteGroup
} from "./server/db";

const app = express();
const PORT = 3000;

// Enable JSON parser with larger limits for photo uploading
app.use(express.json({ limit: "10mb" }));

// Initialize SQLite/JSON Database State
initDB();

// Helper to hash passwords using SHA-256 (safe, zero-dependency)
function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// ----------------------------------------------------
// AUTHENTICATION ROUTES
// ----------------------------------------------------
app.post("/api/auth/login", (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const state = readDB();
    const user = state.users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    if (user.status === "inactive") {
      return res.status(403).json({ error: "User account is suspended" });
    }

    const computedHash = hashPassword(password);
    if (computedHash !== user.passwordHash) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // Generate simple session token
    const token = crypto.randomBytes(16).toString("hex");
    
    // Return sanitized user details + token
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
        email: user.email,
        status: user.status
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/change-password", (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;
    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({ error: "All password fields are required" });
    }

    const state = readDB();
    const index = state.users.findIndex((u) => u.id === userId);
    if (index === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = state.users[index];
    if (hashPassword(currentPassword) !== user.passwordHash) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    state.users[index].passwordHash = hashPassword(newPassword);
    writeDB(state);

    res.json({ success: true, message: "Password updated successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// BENEFICIARY ENDPOINTS
// ----------------------------------------------------
app.get("/api/beneficiaries", (req, res) => {
  try {
    res.json(getBeneficiaries());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/beneficiaries", (req, res) => {
  try {
    const beneficiary = createBeneficiary(req.body);
    res.status(201).json(beneficiary);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/beneficiaries/:id", (req, res) => {
  try {
    const updated = updateBeneficiary(req.params.id, req.body);
    res.json(updated);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/beneficiaries/:id", (req, res) => {
  try {
    deleteBeneficiary(req.params.id);
    res.json({ success: true, message: "Beneficiary deleted successfully" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ----------------------------------------------------
// GROUP ENDPOINTS
// ----------------------------------------------------
app.get("/api/groups", (req, res) => {
  try {
    res.json(getGroups());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/groups", (req, res) => {
  try {
    const group = createGroup(req.body);
    res.status(201).json(group);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/groups/:id", (req, res) => {
  try {
    const updated = updateGroup(req.params.id, req.body);
    res.json(updated);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/groups/:id", (req, res) => {
  try {
    deleteGroup(req.params.id);
    res.json({ success: true, message: "Group deleted successfully" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ----------------------------------------------------
// IGA LOAN ENDPOINTS
// ----------------------------------------------------
app.get("/api/loans", (req, res) => {
  try {
    res.json(getLoans());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/loans", (req, res) => {
  try {
    const loan = createLoan(req.body);
    res.status(201).json(loan);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/loans/:id", (req, res) => {
  try {
    const loan = updateLoan(req.params.id, req.body);
    res.json(loan);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/loans/:id", (req, res) => {
  try {
    deleteLoan(req.params.id);
    res.json({ success: true, message: "Loan deleted successfully" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ----------------------------------------------------
// SAVINGS ENDPOINTS
// ----------------------------------------------------
app.get("/api/savings", (req, res) => {
  try {
    res.json(getSavings());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/savings", (req, res) => {
  try {
    const savingsRecord = transactSavings(req.body);
    res.status(201).json(savingsRecord);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/savings/:id", (req, res) => {
  try {
    const savingsRecord = updateSavings(req.params.id, req.body);
    res.json(savingsRecord);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/savings/:id", (req, res) => {
  try {
    deleteSavings(req.params.id);
    res.json({ success: true, message: "Savings transaction deleted successfully" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ----------------------------------------------------
// COLLECTION / REPAYMENT ENDPOINTS
// ----------------------------------------------------
app.get("/api/collections", (req, res) => {
  try {
    res.json(getCollections());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/collections", (req, res) => {
  try {
    const collection = receiveCollection(req.body);
    res.status(201).json(collection);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/collections/:id", (req, res) => {
  try {
    const collection = updateCollection(req.params.id, req.body);
    res.json(collection);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/collections/:id", (req, res) => {
  try {
    deleteCollection(req.params.id);
    res.json({ success: true, message: "Collection record deleted successfully" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ----------------------------------------------------
// EXPENSE ENDPOINTS
// ----------------------------------------------------
app.get("/api/expenses", (req, res) => {
  try {
    res.json(getExpenses());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/expenses", (req, res) => {
  try {
    const expense = createExpense(req.body);
    res.status(201).json(expense);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/expenses/:id", (req, res) => {
  try {
    deleteExpense(req.params.id);
    res.json({ success: true, message: "Expense record deleted" });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ----------------------------------------------------
// ACCOUNTING & FINANCIAL REPORTS ENDPOINTS
// ----------------------------------------------------
app.get("/api/accounting/journal", (req, res) => {
  try {
    const state = readDB();
    res.json(state.journalEntries);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/accounting/trial-balance", (req, res) => {
  try {
    res.json(generateTrialBalance());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/accounting/income-statement", (req, res) => {
  try {
    res.json(generateIncomeStatement());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/accounting/balance-sheet", (req, res) => {
  try {
    res.json(generateBalanceSheet());
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ----------------------------------------------------
// SYSTEM SETTINGS ENDPOINTS
// ----------------------------------------------------
app.get("/api/settings", (req, res) => {
  try {
    const state = readDB();
    res.json(state.settings);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/settings", (req, res) => {
  try {
    const state = readDB();
    state.settings = { ...state.settings, ...req.body };
    writeDB(state);
    res.json(state.settings);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ----------------------------------------------------
// BACKUP AND RESTORE ENDPOINTS
// ----------------------------------------------------
app.get("/api/backups", (req, res) => {
  try {
    const state = readDB();
    res.json(state.backupLogs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/backups/create", (req, res) => {
  try {
    const result = triggerBackup("manual");
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/backups/restore", (req, res) => {
  try {
    const { filePath } = req.body;
    if (!filePath) {
      return res.status(400).json({ error: "Backup file path is required" });
    }
    const result = restoreBackup(filePath);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// ----------------------------------------------------
// FRONTEND ASSETS AND VITE SERVICE INTEGRATION
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with live HMR
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NGO IGA Management Server successfully listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
