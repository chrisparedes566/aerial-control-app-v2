const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
    // Host reference
    host: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
  // Reference to the Property this channel data belongs to
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
    index: true, // For faster lookups from the channel side
  },

  // Name of the listing channel (e.g., 'Airbnb', 'Vrbo')
  channelName: {
    type: String,
    required: true,
    enum: ['Airbnb', 'Vrbo', 'Booking.com', 'Direct', 'Other'], // Enforce known channel types
  },

  // Channel-specific listing ID (if applicable)
  channelListingId: {
    type: String,
    trim: true,
  },

  // Channel-specific status (e.g., 'syncing', 'not_syncing', 'sync_error')
  status: {
    type: String,
    enum: ['draft', 'syncing', 'not_syncing', 'sync_error'],
    default: 'draft',
  },

  // Store channel-specific data in a flexible format
  // This allows you to add channel-specific fields without changing the schema
  // For example, Airbnb-specific fields can go here
  channelData: {
    type: mongoose.Schema.Types.Mixed,
  },

  // Stores the iCal link for this channel's calendar
  icalLink: {
    type: String,
    trim: true,
  },

  // Stores the last retrieved calendar data from the iCal link
  icalData: {
    type: String,
    trim: true,
  },

    // Stores the last retrieved calendar data from the iCal link
    credentials: {
    apiKey: { type: String },
    token: { type: String },
    // Use `Mixed` to allow for other channel-specific credential fields
    // without changing the schema
    username: {
        type: String,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address.']
      },
    password: {
        type: String,
        minlength: [8, 'Password must be at least 8 characters long.']
      }
    }
  
}, {
  timestamps: true,
});

module.exports = mongoose.model('Channel', channelSchema);