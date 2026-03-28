const mongoose = require('mongoose');

const agencySchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  agencyName:  { type: String, required: true, trim: true },
  type:        { type: String, enum: ['talent', 'casting', 'modeling', 'production', 'management'], default: 'talent' },
  description: { type: String, default: '' },
  website:     { type: String, default: '' },
  phone:       { type: String, default: '' },
  city:        { type: String, default: '' },
  logo:        { type: String, default: '' },
  isVerified:  { type: Boolean, default: false },
  rolesHiring: [{ type: String, enum: ['actor', 'actress', 'model', 'writer', 'director'] }],
  socialLinks: {
    instagram: { type: String, default: '' },
    linkedin:  { type: String, default: '' },
    facebook:  { type: String, default: '' }
  }
}, { timestamps: true });

module.exports = mongoose.model('Agency', agencySchema);
