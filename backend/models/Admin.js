import mongoose from 'mongoose'

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
)

adminSchema.index({ email: 1 }, { unique: true, name: 'admin_email_unique_idx' })

const Admin = mongoose.model('Admin', adminSchema)

export default Admin