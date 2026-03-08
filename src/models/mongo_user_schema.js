const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  // Core user identification
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address.']
  },
  password: {
    type: String,
    required: true,
    minlength: [8, 'Password must be at least 8 characters long.']
  },

  // Role-based access control (RBAC)
  role: {
    type: String,
    enum: ['admin', 'landlord', 'tenant'], // The different types of users
    default: 'tenant', // New users are tenants by default
    required: true
  },
  
  // Profile details
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true,
    // Add custom validation for the phone number
    validate: {
      validator: function(v) {
        // Regex to match a standard phone number format. This allows
        // for different patterns, including country codes and optional
        // special characters. You can adjust this regex as needed.
        return /^\+?\d{1,4}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/.test(v);
      },
      message: props => `${props.value} is not a valid phone number.`
    }
  },
  profilePicture: {
    type: String,
    trim: true,
    default: 'https://via.placeholder.com/150', // Default placeholder image
    validate: {
      validator: function(v) {
        // Simple regex to validate a URL format
        return /(ftp|http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/.test(v);
      },
      message: props => `${props.value} is not a valid URL for the profile picture.`
    }
  },
  propertyListings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property' // 'Property' should match the name of your Property model
  }],
  
  // Account status and management
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true // Adds createdAt and updatedAt timestamps automatically
});

// Middleware to hash the password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Method to compare candidate password with hashed password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (err) {
    throw new Error(err);
  }
};

module.exports = mongoose.model('User', userSchema); // Correct export