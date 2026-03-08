const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  // Host reference
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Custom property ID for public use (8-digit number)
  propertyId: {
    type: Number,
    unique: true, // Ensure each propertyId is unique
    index: true // Add an index for faster lookups
  },

    // Airbnb property ID for public use (8-digit number)
    airbnbPropertyId: {
        type: Number,
        unique: true, // Ensure each propertyId is unique
        index: true // Add an index for faster lookups
    },

  // Basic property information
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },

  // Property details
  propertyType: {
    type: String,
    enum: ['Entire home', 'Private room', 'Shared room', 'Private room in townhouse'],
    required: true
  },
  roomType: {
    type: String,
    enum: ['Entire home/apt', 'Private room', 'Shared room', 'Private room in townhouse'],
    required: true
  },
  accommodates: {
    type: Number,
    required: true,
    min: 1
  },
  bedrooms: {
    type: Number,
    required: true,
    min: 0
  },
  beds: {
    type: Number,
    required: true,
    min: 0
  },
  baths: {
    type: Number,
    required: true,
    min: 0
  },

  checkinTime : {
    type: String,
    required: true,
    trim: true
  },

  checkoutTime : {
    type: String,
    required: true,
    trim: true
  },
  
  // Location and address
  location: {
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      zipcode: { type: String, trim: true },
      country: { type: String, trim: true, required: true }
    },
    geo: {
      type: {
        type: String,
        enum: ['Point'],
        required: true
      },
      coordinates: {
        type: [Number], // [latitude, longitude]
        required: true
      }
    }
  },

  // Photos
  photos: [{
    accessibilityLabel: { type: String, trim: true },
    baseUrl: { type: String, trim: true },
    id: { type: String, trim: true },
    imageMetadata: {
        caption: { type: String, trim: true, maxlength: 250 }
    }
  }],
  
  
  // Pricing and availability
  price: {
    perNight: {
      type: Number,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },

  // Amenities
  amenities: { type: String, trim: true },

  // Booking references
  bookings: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  }],

  // Reviews
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1000
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],

  airbnb_ical_link : { type: String, trim: true },
  
  airbnb_ical_data: { type: mongoose.Schema.Types.Mixed },

  raw_airbnb_property_data : { type: mongoose.Schema.Types.Mixed },

  // Metadata
  status: {
    type: String,
    enum: ['draft', 'listed', 'unlisted', 'unavailable'],
    default: 'draft'
  }
  
}, {
  timestamps: true
});

// Create a 2dsphere index on the 'geo' field for geospatial queries
propertySchema.index({ 'location.geo': '2dsphere' });

// Add a pre-save hook to generate the propertyId if it doesn't exist
propertySchema.pre('save', async function(next) {
  if (!this.propertyId) {
    const customId = await this.model('Property').generateUniqueId();
    this.propertyId = customId;
  }
  next();
});

// Static method to generate a unique, 8-digit number ID
propertySchema.statics.generateUniqueId = async function() {
  let propertyId;
  let isUnique = false;
  
  while (!isUnique) {
    // Generate a random number between 10,000,000 and 99,999,999
    propertyId = Math.floor(Math.random() * (99999999 - 10000000 + 1)) + 10000000;
    
    // Check if the generated ID already exists
    const existingProperty = await this.findOne({ propertyId });
    if (!existingProperty) {
      isUnique = true;
    }
  }
  return propertyId;
};

module.exports = mongoose.model('Property', propertySchema);