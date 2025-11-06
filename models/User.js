const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullname: { type: String, required: true, maxlength: 50 },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, minlength: 8 },
  phone: { type: String, minlength: 10, maxlength: 10 },
  age: { type: Number, min: 1, max: 120 },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  profilePicture: { type: String, default: '' },
  role: { type: String, default: 'user', enum: ['user', 'admin','superadmin'] },
  isAdmin: { type: Boolean, default: false }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('User', userSchema);
