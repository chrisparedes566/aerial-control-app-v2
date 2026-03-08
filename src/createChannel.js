const mongoose = require('mongoose');

// Assuming your Property model is in a separate file named 'Property.js'
const Channel = require('../src/models/mongo_channels_schema.js'); 
// Assuming your Property model is in a separate file named 'Property.js'
const Property = require('../src/models/mongo_property_schema.js'); 
// Assuming your User model is in a separate file named 'User.js'
const User = require('../src/models/mongo_user_schema.js'); 

const createChannel = async () => {
    // Replace with your actual MongoDB connection string
    const MONGODB_URI = 'mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control?retryWrites=true&w=majority&appName=aerial-control';

    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully.');

        // Step 1: Find an existing user to be the host.
        // Replace with the actual _id of a user from your database.
        const hostUser = await User.findOne({ role: 'landlord' });
        const property = await Property.findOne({ host: hostUser._id });

        if (!hostUser) {
            console.error('No host user found with the role "landlord". Please create one first.');
            return;
        }

        // Step 2: Prepare the data from the JSON, including the full photos array
        const channelData = {
            host: hostUser._id, // Assign the ObjectId of the host
            property: property,
            channelName: 'Airbnb',
            channelListingId: property.airbnbPropertyId,
            status: property.status,
            channelData: property.raw_airbnb_property_data,
            icalLink: property.airbnb_ical_link,
            icalData: property.airbnb_ical_data,
            credentials: {
                apiKey: null,
                token: null,
                username: null,
                password: null
            }
        };

        // Step 3: Create a new Property document and save it.
        const newChannel = new Channel(channelData);
        const savedChannel = await newChannel.save();

        console.log('Successfully created and saved channel:', savedChannel);

    } catch (error) {
        console.error('Error creating Channel:', error);
    } finally {
        // Close the connection
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
};

// Run the script
createChannel();