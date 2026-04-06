import mongoose from "mongoose";

const auditSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  recordId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Record"
  },
  details: String
}, { timestamps: true });

export default mongoose.model("AuditLog", auditSchema);