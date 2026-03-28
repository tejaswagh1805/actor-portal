const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true },
  email:   { type: String, required: true, unique: true, lowercase: true },
  password:{ type: String, required: true },
  role: {
    type: String,
    enum: ['actor', 'actress', 'model', 'writer', 'director'],
    required: true
  },
  isAdmin: { type: Boolean, default: false }
}, { timestamps: true, collection: 'users' });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
