const mongoose = require('mongoose');

// Assuming your Property model is in a separate file named 'Property.js'
const Property = require('../src/models/mongo_property_schema.js'); 
// Assuming your User model is in a separate file named 'User.js'
const User = require('../src/models/mongo_user_schema.js'); 

const createProperty = async () => {
    // Replace with your actual MongoDB connection string
    const MONGODB_URI = 'mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control';

    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully.');

        // Step 1: Find an existing user to be the host.
        // Replace with the actual _id of a user from your database.
        const hostUser = await User.findOne({ role: 'landlord' });

        if (!hostUser) {
            console.error('No host user found with the role "landlord". Please create one first.');
            return;
        }

        // Step 2: Prepare the data from the JSON, including the full photos array
        const propertyData = {
            title: "Home in Miami · ★4.96 · 4 bedrooms · 7 beds · 2 baths",
            description: "5-STAR SUPERHOST EXPERIENCE",
            host: hostUser._id, // Assign the ObjectId of the host
            type: "Entire home/apt",
            accommodates: 8,
            bedrooms: 4,
            beds: 7,
            baths: 2,
            location: {
                address: {
                    city: "Miami",
                    country: "US"
                },
                geo: {
                    type: "Point",
                    coordinates: [-80.42274, 25.67394] // [longitude, latitude]
                }
            },
            // The complete photos array
            photos: [
                { url: 'https://a0.muscache.com/im/pictures/miso/Hosting-49964761/original/423f32e6-facc-495e-8cbc-463713f60512.jpeg' },
                { url: 'https://a0.muscache.com/im/pictures/miso/Hosting-49964761/original/25b3400d-f215-46f0-a36c-2f954784a9e2.jpeg' },
                { url: 'https://a0.muscache.com/im/pictures/miso/Hosting-49964761/original/c4d7e2c9-6f57-4171-8b01-52e46b89e7c5.jpeg' },
                { url: 'https://a0.muscache.com/im/pictures/miso/Hosting-49964761/original/03831862-e9c5-430b-a01c-99d63c5d7967.jpeg' }
            ],
            price: {
                perNight: 300 // Assuming a price, as the JSON didn't specify
            },
            amenities: ["Allows children", "Allows infants", "Allows pets", "WiFi"] 
        };

        // Step 3: Create a new Property document and save it.
        const newProperty = new Property(propertyData);
        const savedProperty = await newProperty.save();

        console.log('Successfully created and saved property:', savedProperty);

    } catch (error) {
        console.error('Error creating property:', error);
    } finally {
        // Close the connection
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
};

// Run the script
createProperty();