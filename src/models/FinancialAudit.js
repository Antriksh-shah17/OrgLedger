import mongoose from "mongoose";

// Immutable Financial Audit Trail
const financialAuditSchema = new mongoose.Schema({
  // Transaction Details
  transactionId: { type: String, required: true },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  operation: {
    type: String,
    enum: ["CREATE", "UPDATE", "DELETE", "RESTORE"],
    required: true
  },

  // Record Data (snapshot)
  recordData: {
    recordId: mongoose.Schema.Types.ObjectId,
    amount: Number,
    type: { type: String, enum: ["income", "expense"] },
    category: String,
    date: Date,
    notes: String,
    previousAmount: Number, // For updates
    previousCategory: String,
    previousNotes: String
  },

  // Audit Metadata
  timestamp: { type: Date, default: Date.now, immutable: true },
  ipAddress: { type: String, required: true },
  userAgent: String,
  sessionId: String,

  // Compliance Data
  complianceFlags: {
    highValue: { type: Boolean, default: false }, // Transactions > 10,000
    unusualPattern: { type: Boolean, default: false },
    manualReview: { type: Boolean, default: false }
  },

  // Digital Signature (for immutability verification)
  hash: { type: String }, // SHA-256 hash of the record
  previousHash: { type: String }, // Chain previous record

  // Regulatory Reporting
  regulatory: {
    reportable: { type: Boolean, default: false },
    reported: { type: Boolean, default: false },
    reportDate: Date,
    authority: String // e.g., "FINCEN", "IRS"
  }
}, {
  timestamps: true,
  collection: 'financial_audits'
});

// Indexes for performance and compliance
financialAuditSchema.index({ userId: 1, timestamp: -1 });
financialAuditSchema.index({ transactionId: 1 }, { unique: true });
financialAuditSchema.index({ "complianceFlags.highValue": 1 });
financialAuditSchema.index({ "regulatory.reportable": 1 });
financialAuditSchema.index({ timestamp: -1 });

// Pre-save middleware removed - hash generation moved to service layer
// financialAuditSchema.pre('save', function(next) {
//   // Hash generation now handled in recordService.js
// });

// Static method to verify audit chain integrity
financialAuditSchema.statics.verifyChainIntegrity = async function() {
  const audits = await this.find({}, {}, { sort: { createdAt: 1 } });
  let previousHash = null;

  for (const audit of audits) {
    if (audit.previousHash !== previousHash) {
      return { valid: false, brokenAt: audit.transactionId };
    }
    previousHash = audit.hash;
  }

  return { valid: true };
};

// Method to check for suspicious activity
financialAuditSchema.methods.isSuspicious = function() {
  const amount = Math.abs(this.recordData.amount || 0);

  // High value transaction
  if (amount > 10000) {
    this.complianceFlags.highValue = true;
  }

  // Round number amounts (potential money laundering indicator)
  if (amount > 1000 && amount % 1000 === 0) {
    this.complianceFlags.unusualPattern = true;
  }

  return this.complianceFlags.highValue || this.complianceFlags.unusualPattern;
};

export default mongoose.model("FinancialAudit", financialAuditSchema);