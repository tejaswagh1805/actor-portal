const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  bio:          { type: String, default: '' },
  age:          { type: Number },
  gender:       { type: String, enum: ['male', 'female', 'other'] },
  nationality:  { type: String, default: '' },
  height:       { type: String, default: '' },
  weight:       { type: String, default: '' },
  languages:    [{ type: String }],
  skills:       [{ type: String }],
  experience:   { type: String, default: '' },
  profileImage: { type: String, default: '' },
  gallery:      [{ type: String }],
  videoReel:    { type: String, default: '' },
  resume:       { type: String, default: '' },
  socialLinks: {
    instagram: { type: String, default: '' },
    twitter:   { type: String, default: '' },
    facebook:  { type: String, default: '' },
    imdb:      { type: String, default: '' }
  },
  isPublic:     { type: Boolean, default: true },
  status:       { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
  isVerified:   { type: Boolean, default: false },
  isFeatured:   { type: Boolean, default: false },
  avgRating:    { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  viewCount:    { type: Number, default: 0 },
  city:         { type: String, default: '' },
  phone:        { type: String, default: '' },
  awards: [{
    title:       { type: String, required: true },
    year:        { type: String },
    description: { type: String }
  }],
  workExperience: [{
    title:       { type: String, required: true },
    type:        { type: String, enum: ['film', 'series', 'show', 'ad', 'theatre', 'other'], default: 'other' },
    role:        { type: String },
    year:        { type: String },
    description: { type: String }
  }]
}, { timestamps: true, collection: 'Profile' });

module.exports = mongoose.model('Profile', profileSchema);
