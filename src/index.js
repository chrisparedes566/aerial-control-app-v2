const express = require('express')
const app = express()
const port = process.env.PORT || 4040;
const cons = require('consolidate');
const path = require('path');
const request = require('request');
const bodyParser = require('body-parser');
const session = require('express-session');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('../src/models/mongo_user_schema.js'); // Correct import
const Property = require('../src/models/mongo_property_schema.js'); 
const asyncHandler = require('express-async-handler'); // handles async errors


if(port === 4040){
  require('dotenv').config()
}

var axios = require('axios');

let August = require('august-api');

let august = new August({
  installId: process.env.YALE_ID, // Can be anything, but save it for future use on this account
  augustId : process.env.YALE_USERNAME, // Phone must be formatted +[countrycode][number] or email format
  password: process.env.YALE_PASSWORD
})

app.use(session({
  secret: 'SECRET_KEY',
  // create new redis store.
  //store: new redisStore({ host: 'localhost', port: 6379, client: client}),
  saveUninitialized: false,
  resave: true,
  cookie: {
      secure: false, // if true only transmit cookie over https
      httpOnly: false
  }
}));

app.use((req, res, next) => {
  res.locals.admin_data = req.session.admin_data || null;
  next();
});

const wifi = require('node-wifi');

// Initialize wifi module
// Absolutely necessary even to set interface to null
wifi.init({
  iface: null // network interface, choose a random wifi interface if set to null
});

app.post('/connect-to-wifi', (req, res) => {
  // Connect to a network
  wifi.connect({ ssid: process.env.WIFI_SSID, password: process.env.WIFI_PASSWORD }, () => {
    console.log('Connected');
  });
})

app.post('/redirect-to-oauth-server', (req, res) => {
  res.redirect(authorizationUrl);
})

let googleApiCredentials;

app.post('/get-google-api-credentials', (req, res) => {
  ; (async () => {

    await getGoogleApiCredentials();
    res.send(googleApiCredentials)

  })()

})


const { MongoClient } = require('mongodb');

async function getAllDocuments(databaseName, collectionName) {
    const uri = "mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/google-api-credentials"; // Your MongoDB connection string
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const database = client.db(databaseName);
        const collection = database.collection(collectionName);

        const allDocuments = await collection.find({}).toArray();
        //console.log(`All documents in ${collectionName}:`, allDocuments);
        googleApiCredentials = allDocuments;
        return allDocuments;
    } finally {
        await client.close();
    }v
}

// Example usage:
getAllDocuments('aerial-control', 'google-api-credentials')
    .catch(console.error);

async function getGoogleApiCredentials(){
  
  getAllDocuments('aerial-control', 'google-api-credentials')
  .catch(console.error);

}

let propertyData;

app.post('/get-property-data', (req, res) => {
  ; (async () => {

    // await getPropertyData();
    // res.send(propertyData)

  })()

})

// async function getPropertyData(){

//   var data = JSON.stringify({
//     "collection": "airbnb-listings",
//     "database": "airbnb-listings",
//     "dataSource": "aerial-control"
//   });
//   var config = {
//     method: 'post',
//     url: 'https://data.mongodb-api.com/app/data-vefznnv/endpoint/data/v1/action/findOne',
//     headers: {
//       'Content-Type': 'application/json',
//       'Access-Control-Request-Headers': '*',
//       'api-key': process.env.MONGO_API_KEY,
//       'Accept': 'application/ejson'
//     },
//     data: data,
//     maxContentLength: 2000
//   };
//    await axios(config)
//     .then(function (response) {
//       propertyData = response.data.document;
//       return response.data.document;
//     })
//     .catch(function (error) {
//         console.log(error);
//     });

// }

function extractPropertyId(propertyURL, start, end) {
  const originalString = propertyURL;
  const startDelimiter = start;
  const endDelimiter = end;

  const startIndex = originalString.indexOf(startDelimiter);
  if (startIndex !== -1) {
    const startIndexAfterDelimiter = startIndex + startDelimiter.length;
    const endIndex = originalString.indexOf(endDelimiter);
    if (endIndex !== -1) {
      const extractedSubstring = originalString.substring(startIndexAfterDelimiter, endIndex);
      return extractedSubstring;
    } else {
      console.log("End delimiter not found after start delimiter.");
      return null;
    }
  } else {
    console.log("Start delimiter not found.");
    return null;
  }
}

/**
 * Fetches property data from the Airbnb API using the given property ID.
 * @param {string} propertyId The ID of the Airbnb property.
 * @returns {Promise<object>} The property data.
 * @throws {Error} If the API request fails.
 */
async function getAirbnbPropertyData(propertyId) {
  const options = {
    method: 'GET',
    url: 'https://airbnb19.p.rapidapi.com/api/v2/getPropertyDetails',
    params: { propertyId: propertyId },
    headers: {
      'x-rapidapi-key': 'f36dd86325msh8546a836f2b7688p195821jsn8ce3226a800d',
      'x-rapidapi-host': 'airbnb19.p.rapidapi.com'
    }
  };

  const { data } = await axios.request(options);
  return data;
}

const createProperty = async (propData) => {
    // Replace with your actual MongoDB connection string
    const MONGODB_URI = 'mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control';

    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully.');

        const propID = propData.airbnbPropertyId;
        const property = await Property.findOne({ airbnbPropertyId: propID });

        if (property) {
            console.error('Property already imported.');
            return;
        }
        
        const newProperty = new Property(propData);
        const savedProperty = await newProperty.save();

        // Example usage:
        return addPropertyIdToUser(propData.host, savedProperty._id);

        //console.log('Successfully created and saved property:', savedProperty);

    } catch (error) {
        console.error('Error creating property:', error);
    } finally {
        // Close the connection
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
};

let userProperties;

async function getUserProperties(userId){
  // 1. Get the list of property IDs from the authenticated user
  const MONGODB_URI = 'mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control';

  try {
      await mongoose.connect(MONGODB_URI);
      console.log('Connected to MongoDB successfully.');
      
      const currentUser = await User.findOne({ _id: userId });
      
      const propertyIds = currentUser.propertyListings;

      // 2. Query the Property collection using the $in operator
      // Mongoose automatically handles converting strings to ObjectIds for $in.
      const properties = userProperties = await Property.find({ _id: { $in: propertyIds } });

      return properties;
  } catch (err) {
    console.log(err.message);
  } finally {
      // Close the connection
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB.');
  }
}

app.post('/get-user-properties', async (req, res) => {
  // 1. Get the list of property IDs from the authenticated user
  const MONGODB_URI = 'mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control';
  const userID = req.query.userID;
  try {
      await mongoose.connect(MONGODB_URI);
      console.log('Connected to MongoDB successfully.');
      
      const currentUser = await User.findOne({ _id: userID });
      
      const propertyIds = currentUser.propertyListings;

      // 2. Query the Property collection using the $in operator
      // Mongoose automatically handles converting strings to ObjectIds for $in.
      const properties = userProperties = await Property.find({ _id: { $in: propertyIds } });

      res.status(200).json(properties);
  } catch (err) {
      res.status(500).send(err.message);
  } finally {
      // Close the connection
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB.');
  }
});

app.post('/push-property-id', (req, res) => {
  ; (async () => {
    const MONGODB_URI = 'mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control';
    try {
        await mongoose.connect(MONGODB_URI);
        const propID = req.query.prop_id;
        const property = await User.findOne({ propertyListings: propID });
        if (property) {
            console.error('Property already imported.');
            return;
        }
        return addPropertyIdToUser(req.session.admin_data._id, propID);

    } catch (error) {
        console.error('Error creating property:', error);
    }
        
  })()

})

async function addPropertyIdToUser(userId, newPropertyId) {
  const MONGODB_URI = 'mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control';

  try {
    await mongoose.connect(MONGODB_URI);

    const user = await User.findByIdAndUpdate(
      userId,
      { $push: { propertyListings: newPropertyId } },
      { new: true } // Returns the updated document
    );

    if (!user) {
      console.log('User not found.');
      return null;
    }

    console.log('Property ID successfully added to user:', user);
    return user;
  } catch (error) {
    console.error('Error adding property ID:', error);
    return null;
  }
    
}

async function getGoogleMapsData(url) {
    try {
      const response = await axios.get(url);
      const data = response.data;

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        return data;
      }

      return null;

    } catch (error) {
      console.error("Error fetching data from Google Maps Geocoding API:", error);
      // Ensure a value is returned even in case of an error
      return null;
    }
}

app.post('/get-actualized-user-data', checkAdminLogin, asyncHandler(async (req, res) => {
  try {
    await mongoose.connect("mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control", { useNewUrlParser: true, useUnifiedTopology: true });

    const user = await User.findOne({ _id: res.locals.admin_data._id });

    if (user) {
      res.status(200).json(user);
    } else {
      res.send( JSON.stringify({ 'response' : 'Could not update adminData variable.' }) )
    }
  } catch (error) {
      res.status(400).send(error);
  }
}))

app.post('/import-airbnb-calendar', checkAdminLogin, asyncHandler(async (req, res) => {
    const hostData = req.session.admin_data;
    const hostID = hostData._id;
    const iCalLink = req.query.ical_link;
    const iCalLinkClean = iCalLink.replaceAll(" ", "");
    const startDelimiter = 'https://www.airbnb.com/calendar/ical/';
    const endDelimiter = '.ics';
    if(iCalLinkClean.includes(startDelimiter) && iCalLinkClean.startsWith(startDelimiter)){
      const propID = extractPropertyId(iCalLinkClean, startDelimiter, endDelimiter);
      const userProperties= await getUserProperties(hostID);
      userProperties.forEach(function(property){
        console.log(property.airbnbPropertyId + " = " + propID);
        if(Number(property.airbnbPropertyId) == Number(propID)){
          console.log(property.airbnbPropertyId + " matches!");
          const message = `<p>Property already exists.</p>`;
          res.status(200).send(message);
          return;
        }
      })
      const propData = await getAirbnbPropertyData(propID);
      try {
        // Example usage
        extractIcsData(iCalLinkClean)
        .then(async data => {
          if(data){
              const airbnbPropID = propData.data.clientLoggingData.productId;
              const propTitle = propData.data.sections.title.title;
              const propDescription = JSON.stringify(propData.data.sections.descriptionDefault.descriptionSummary);
              const propType = propData.data.propertyType;
              const roomType = propData.data.roomType;
              const propAccomodates = propData.data.personCapacity;
              const propBedrooms = parseInt(propData.data.sections.availabilityCalendarDefault.descriptionItems['1'].title);
              const propBaths = parseInt(propData.data.sections.availabilityCalendarDefault.descriptionItems['2'].title);
              const propCity = propData.data.location;
              const longitude = propData.data.listingLng;
              const latitude = propData.data.listingLat;
              let propState; 
              let propZip;
              const googleMapsData = await getGoogleMapsData(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.GOOGLE_MAPS_API_KEY}`);
              getAddress();
              function getAddress(){
                const addressComponents = googleMapsData.results[0].address_components;
                // Iterate through the address components to find the one with type 'postal_code'
                for (const component of addressComponents) {
                  if (component.types.includes('administrative_area_level_1')) {
                    // Return the long_name, which contains the full postal code
                    propState = component.long_name;
                  }
                  if (component.types.includes('postal_code')) {
                    // Return the long_name, which contains the full postal code
                    propZip = component.long_name;
                  }
                }
              }
              const propCountry = propData.data.productCountry;
              const photosArray = propData.data.sections.photoTour.mediaItems;
              const propAmenities = JSON.stringify(propData.data.sections.amenities);
              const propCheckin = JSON.stringify(propData.data.sections.policies.houseRules[0].title);
              const propCheckout = JSON.stringify(propData.data.sections.policies.houseRules[1].title);
  
              const propDataObj = {
                host: hostID,
                airbnbPropertyId: airbnbPropID,
                title : propTitle,
                description: propDescription,
                propertyType : propType,
                roomType : roomType,
                accommodates: propAccomodates,
                bedrooms: propBedrooms,
                beds: propBedrooms,
                baths: propBaths,
                checkinTime : propCheckin,
                checkoutTime : propCheckout,
                location: {
                  address: {
                    street: '',
                    city: propCity,
                    state: propState,
                    zipcode: propZip,
                    country: propCountry
                  },
                  geo: {
                    type: 'Point',
                    coordinates: [ latitude , longitude ]
                  }
                },
                photos: photosArray,
                amenities: propAmenities,
                bookings: null,
                reviews: null,
                airbnb_ical_link : iCalLinkClean,
                airbnb_ical_data: JSON.stringify(data),
                raw_airbnb_property_data : JSON.stringify(propData.data)
              }
              const result = req.session.admin_data = await createProperty(propDataObj);
              const resultObj = {
                admin_data : result,
                message : 'Import successful',
                status: 200
              }
              res.json(resultObj);
            
          } else {
            const errorHTML = `<p>Property data not found. Copy and paste iCal link from Airbnb's calendar availability tool and try again.</p>`;
            res.status(400).send(errorHTML);
          }
        })
        .catch(error => {
          console.error('Failed to extract data:', error);
        });
      } catch (error) {
        const errorHTML = `<p>There was an error retreiving iCal JSON data. Here's the error message: ${error}</p>`;
        res.status(400).send(errorHTML);
      }

    } else {
      const errorHTML = `<p>Incorrect iCal link format. Please paste iCal link from Airbnb's calendar availability tool and try again.</p>`;
      res.status(400).send(errorHTML);
    }

}));


app.post('/import-vrbo-calendar', checkAdminLogin, asyncHandler(async (req, res) => {
  const hostData = req.session.admin_data;
  const hostID = hostData._id;
  const iCalLink = req.query.ical_link;
  const iCalLinkClean = iCalLink.replaceAll(" ", "");
  const startDelimiter = 'http://www.vrbo.com/icalendar/';
  const endDelimiter = '.ics';
  if(iCalLinkClean.includes(startDelimiter) && iCalLinkClean.startsWith(startDelimiter)){
    const propID = extractPropertyId(iCalLinkClean, startDelimiter, endDelimiter);
    const userProperties= await getUserProperties(hostID);
    userProperties.forEach(function(property){
      console.log(property.airbnbPropertyId + " = " + propID);
      if(Number(property.airbnbPropertyId) == Number(propID)){
        console.log(property.airbnbPropertyId + " matches!");
        const message = `<p>Property already exists.</p>`;
        res.status(200).send(message);
        return;
      }
    })
    const propData = await getAirbnbPropertyData(propID);
    try {
      // Example usage
      extractIcsData(iCalLinkClean)
      .then(async data => {
        if(data){
            const airbnbPropID = propData.data.clientLoggingData.productId;
            const propTitle = propData.data.sections.title.title;
            const propDescription = JSON.stringify(propData.data.sections.descriptionDefault.descriptionSummary);
            const propType = propData.data.propertyType;
            const roomType = propData.data.roomType;
            const propAccomodates = propData.data.personCapacity;
            const propBedrooms = parseInt(propData.data.sections.availabilityCalendarDefault.descriptionItems['1'].title);
            const propBaths = parseInt(propData.data.sections.availabilityCalendarDefault.descriptionItems['2'].title);
            const propCity = propData.data.location;
            const longitude = propData.data.listingLng;
            const latitude = propData.data.listingLat;
            let propState; 
            let propZip;
            const googleMapsData = await getGoogleMapsData(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${process.env.GOOGLE_MAPS_API_KEY}`);
            getAddress();
            function getAddress(){
              const addressComponents = googleMapsData.results[0].address_components;
              // Iterate through the address components to find the one with type 'postal_code'
              for (const component of addressComponents) {
                if (component.types.includes('administrative_area_level_1')) {
                  // Return the long_name, which contains the full postal code
                  propState = component.long_name;
                }
                if (component.types.includes('postal_code')) {
                  // Return the long_name, which contains the full postal code
                  propZip = component.long_name;
                }
              }
            }
            const propCountry = propData.data.productCountry;
            const photosArray = propData.data.sections.photoTour.mediaItems;
            const propAmenities = JSON.stringify(propData.data.sections.amenities);
            const propCheckin = JSON.stringify(propData.data.sections.policies.houseRules[0].title);
            const propCheckout = JSON.stringify(propData.data.sections.policies.houseRules[1].title);

            const propDataObj = {
              host: hostID,
              airbnbPropertyId: airbnbPropID,
              title : propTitle,
              description: propDescription,
              propertyType : propType,
              roomType : roomType,
              accommodates: propAccomodates,
              bedrooms: propBedrooms,
              beds: propBedrooms,
              baths: propBaths,
              checkinTime : propCheckin,
              checkoutTime : propCheckout,
              location: {
                address: {
                  street: '',
                  city: propCity,
                  state: propState,
                  zipcode: propZip,
                  country: propCountry
                },
                geo: {
                  type: 'Point',
                  coordinates: [ latitude , longitude ]
                }
              },
              photos: photosArray,
              amenities: propAmenities,
              bookings: null,
              reviews: null,
              airbnb_ical_link : iCalLinkClean,
              airbnb_ical_data: JSON.stringify(data),
              raw_airbnb_property_data : JSON.stringify(propData.data)
            }
            const result = req.session.admin_data = await createProperty(propDataObj);
            const resultObj = {
              admin_data : result,
              message : 'Import successful',
              status: 200
            }
            res.json(resultObj);
          
        } else {
          const errorHTML = `<p>Property data not found. Copy and paste iCal link from Airbnb's calendar availability tool and try again.</p>`;
          res.status(400).send(errorHTML);
        }
      })
      .catch(error => {
        console.error('Failed to extract data:', error);
      });
    } catch (error) {
      const errorHTML = `<p>There was an error retreiving iCal JSON data. Here's the error message: ${error}</p>`;
      res.status(400).send(errorHTML);
    }

  } else {
    const errorHTML = `<p>Incorrect iCal link format. Please paste iCal link from Airbnb's calendar availability tool and try again.</p>`;
    res.status(400).send(errorHTML);
  }

}));

// Use asyncHandler to wrap your route handler, which catches and forwards
// any unhandled errors to Express's error-handling middleware.
app.post('/get-airbnb-property-data', checkAdminLogin, asyncHandler(async (req, res) => {
  const propertyURL = req.query.property_url;

  const propertyId = extractPropertyId(propertyURL, 'https://www.airbnb.com/rooms/', '?');
  
  if (!propertyId) {
    // Respond with a 400 Bad Request error for an improper link format.
    const errorHTML = `<i class="fa fa-exclamation-circle" aria-hidden="true"></i>Improper link format. Please check and try again.`;
    res.status(400).send(errorHTML);
    return;
  }

  try {
    const propertyAirbnbData = await getAirbnbPropertyData(propertyId);
    console.log('Successfully fetched Airbnb data:', propertyAirbnbData);
    res.json(propertyAirbnbData); // Use res.json for sending JSON data
  } catch (error) {
    console.error('Error fetching Airbnb property data:', error);
    // Send a 500 Internal Server Error response for API-related issues.
    res.status(500).send('Error fetching data from API');
  }
}));

const ical = require('node-ical');

async function extractIcsData(url) {
  try {
    const data = await ical.async.fromURL(url);
    return data;
  } catch (error) {
    console.error('An error occurred during extraction:', error);
    // Propagate the error so the caller knows something went wrong
    throw error;
  }
}

app.get('/get-ical-data', (req, res) => {
  ; (async () => {
    let icalURL = req.query.ical_url;
    let icalData = await extractIcsData(icalURL);
    res.send( JSON.stringify(icalData) );
  })()

})

async function updateCalendarsCron() {
  try {
      // Connect to MongoDB
      await mongoose.connect("mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control", { useNewUrlParser: true, useUnifiedTopology: true });


      // 1. Get all properties (find all documents)
      const allProperties = await Property.find({});
      let icalData;
      // 2. Perform the update logic (example: set 'status' to 'active' if it's 'inactive')
      // It is more efficient to use a single updateMany operation rather than iterating and updating each document individually.
      allProperties.forEach(function(doc) {
        let icalURL = doc.airbnb_ical_link;
        (async () => {
          icalData = await extractIcsData(icalURL);
        })().then(function(){
          updateProperties(icalData)
        });;
        
        async function updateProperties(data){
          const client = new MongoClient("mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control");

          await client.connect();
          const database = client.db("aerial-control"); // Replace with your database name
          const collection = database.collection("properties"); // Replace with your collection name
          const specificDate = new Date();

          const filter = { "_id": doc._id }; // Criteria to select the document to update
          const updateDoc = {"$set": {
            "airbnb_ical_data": JSON.stringify(data),
            "updatedAt" : specificDate
          } }; // Modifications to apply

          const result = await collection.updateOne(filter, updateDoc);

        }

      });

  } catch (error) {
      console.error('Error during MongoDB operation:', error);
  } finally {
      // Close the connection after the task is done
      await mongoose.connection.close();
      console.log('MongoDB connection closed.');
  }
}

const cron = require('node-cron');

// Schedule the function to run every hour
// The cron expression '*/5 * * * *' means "every 5 minutes"
cron.schedule('*/5 * * * *', () => {
  updateCalendarsCron();
});

console.log('iCal data fetcher scheduled to run every 5 minutes.');
// Run the function once immediately upon script start
updateCalendarsCron();

// view engine setup
app.engine('html', cons.swig)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'html');
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.json());
app.use(express.urlencoded({extended: false}));
app.use(express.json());


const Wyze = require('wyze-api')
const Logger = require("@ptkdev/logger")
const logger = new Logger()

const options = {
  username: process.env.WYZE_API_USERNAME,
  password: process.env.WYZE_API_PASSWORD,
  keyId: process.env.WYZE_KEY_ID,
  apiKey: process.env.WYZE_API_KEY,
  persistPath: "./",
  logLevel: "none"
}

function checkLogin(req, res, next) {
  //check login here
  if (req.session.reservation_data) {
      next();
  } else {
      return res.redirect(req.baseUrl + "/");
  }
}

function checkAdminLogin(req, res, next) {
  //check login here
  if (req.session.admin_data) {
      next();
  } else {
    // Check if the request is an AJAX request
    if (req.xhr || req.headers.accept.indexOf('json') > -1) {
      // Respond with a JSON object indicating a redirect is needed
      // Use a 401 Unauthorized status code
      return res.status(401).json({ redirect: '/admin' });
    } else {
      // For regular requests, perform a standard redirect
      return res.redirect(req.baseUrl + "/admin");
    }      
  }
}

app.get('/', (req, res) => {
  // Store state in the session
  if(req.session.reservation_data){
    res.render('home-dashboard')
  } else {
    res.render('login')
  }
})

app.get('/admin', (req, res) => {
  if(req.session.isAdmin && req.session.isLoggedIn){
    return res.redirect(req.baseUrl + "/admin-dashboard");
  }
  res.render('admin-login')
})

app.get('/rooms', checkLogin, (req, res) => {
  res.render('rooms')
})

app.get('/home-dashboard', checkLogin, (req, res) => {
  res.render('home-dashboard')
})

app.get('/yale-admin', (req, res) => {
  res.render('yale-admin')
})

app.get('/roku-remote', (req, res) => {
  res.render('roku-remote')
})

app.get('/calendar', (req, res) => {
  res.render('calendar')
})

app.post('/yale-login', (req, res) => {

  august.authorize();

  res.send( JSON.stringify({ 'status_code' : '200', 'status' : 'Success! Please enter 6-digit verification code to continue.' }) )

})

app.post('/yale-verification', (req, res) => {

  var verificationCode = req.body.verification_code;

  august.validate(verificationCode)

  res.send( JSON.stringify({ 'status_code' : '200', 'status' : 'Success!' }) )

})

app.post('/get-yale-locks', (req, res) => {
  ; (async () => {
    let lockDetails
    
    lockDetails = await august.details()
    res.send( JSON.stringify(lockDetails) )

  })()

})

app.post('/update-google-auth-code', (req, res) => {
  ; (async () => {

          var googleApiCode = req.body.google_api_code;

          var data = JSON.stringify({
            "dataSource": "aerial-control",
            "database": "aerial-control",
            "collection": "google-api-credentials",
            "filter": {
              "_id": { "$oid": process.env.GOOGLE_CREDENTIALS_COLLECTION_ID }
            },
            "update": {
              "$set": {
                "google_api_code": googleApiCode,
                "last_update" : Date.now()
              }
            }
          });
          var config = {
            method: 'post',
            url: 'https://data.mongodb-api.com/app/data-vefznnv/endpoint/data/v1/action/updateOne',
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Request-Headers': '*',
              'api-key': process.env.MONGO_API_KEY,
              'Accept': 'application/ejson'
            },
            data: data
          };
          axios(config)
            .then(function (response) {
                updateGoogleApiTokens();
                res.send( JSON.stringify(response.data) )
            })
            .catch(function (error) {
                console.log(error);
            });

  })()

})

// app.post('/update-google-api-tokens', (req, res) => {
//   ; (async () => {

//     updateGoogleApiTokens();
        
//   })()

// })

// async function updateGoogleApiTokens(){

//   var data = JSON.stringify({
//     "collection": "google-api-credentials",
//     "database": "aerial-control",
//     "dataSource": "aerial-control"
//   });
//   var config = {
//     method: 'post',
//     url: 'https://data.mongodb-api.com/app/data-vefznnv/endpoint/data/v1/action/findOne',
//     headers: {
//       'Content-Type': 'application/json',
//       'Access-Control-Request-Headers': '*',
//       'api-key': process.env.MONGO_API_KEY,
//       'Accept': 'application/ejson'
//     },
//     data: data
//   };
//   axios(config)
//     .then(function (response) {
//         var googleApiCode = response.data.document.google_api_code;
//         let payload = {
//           grant_type: 'authorization_code',
//           code: googleApiCode,
//           client_id: process.env.GOOGLE_API_CLIENT_ID,
//           client_secret: process.env.GOOGLE_API_CLIENT_SECRET,
//           redirect_uri: 'https://aerial-control.onrender.com',
//         };
        
//         axios
//           .post(`https://www.googleapis.com/oauth2/v4/token`, payload, {
//             headers: {
//               'Content-Type': 'application/json;',
//             },
//           })
//           .then((res) => {

//             var data = JSON.stringify({
//               "dataSource": "aerial-control",
//               "database": "aerial-control",
//               "collection": "google-api-credentials",
//               "filter": {
//                 "_id": { "$oid": process.env.GOOGLE_CREDENTIALS_COLLECTION_ID }
//               },
//               "update": {
//                 "$set": {
//                   "access_token": res.data.access_token,
//                   "refresh_token": res.data.refresh_token,
//                   "last_update" : Date.now()
//                 }
//               }
//             });
//             var config = {
//               method: 'post',
//               url: 'https://data.mongodb-api.com/app/data-vefznnv/endpoint/data/v1/action/updateOne',
//               headers: {
//                 'Content-Type': 'application/json',
//                 'Access-Control-Request-Headers': '*',
//                 'api-key': process.env.MONGO_API_KEY,
//                 'Accept': 'application/ejson'
//               },
//               data: data
//             };
//             axios(config)
//               .then(function (response) {
//                   console.log(JSON.stringify(response.data));
//               })
//               .catch(function (error) {
//                   console.log(error);
//               });

//             return res.data;
//           })
//           .catch((err) => console.log('err: ', err));
//     })
//     .catch(function (error) {
//         console.log(error);
//     });


// }

app.post('/get-current-thermostat-temp', (req, res) => {

    getGoogleApiCredentials().then(function(){
      var access_token = googleApiCredentials[0].access_token;
      var config = {
        method: 'GET',
        url: 'https://smartdevicemanagement.googleapis.com/v1/enterprises/' + process.env.GOOGLE_PROJECT_ID + '/devices',
        headers:{
          'Content-Type' : 'application/json',
          'Authorization': 'Bearer ' + access_token
        }
      };
      axios(config)
        .then(function (response) {
          res.send(response.data.devices[0]);
        })
        .catch(function (error) {
            console.log(error);
      });
    });

      
})


app.post('/get-2-legged-access-token', (req, res) => {
    let client_id = process.env.AUTODESK_CLIENT_ID;
    let client_secret = process.env.AUTODESK_CLIENT_SECRET;
    let base64String = btoa(client_id + ':' + client_secret);
    var config = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept' : 'application/json',
        'Authorization' : 'Basic ' + base64String
      },
      url: 'https://developer.api.autodesk.com/authentication/v2/token',
      data: {
        grant_type : 'client_credentials',
        scope : 'data:read'
      }
    };
    axios(config)
      .then(function (response) {
          res.send( JSON.stringify(response.data) )
      })
      .catch(function (error) {
          console.log(error);
      });
    
})


app.post('/get-google-devices', (req, res) => {
  ; (async () => {
    await getGoogleApiCredentials();
    var access_token = googleApiCredentials[0].access_token;
    
    var config = {
      method: 'get',
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Request-Headers': '*',
        'Authorization': 'Bearer ' + access_token
      },
      url: 'https://smartdevicemanagement.googleapis.com/v1/enterprises/' + process.env.GOOGLE_PROJECT_ID + '/devices',
    };
    axios(config)
      .then(function (response) {
          res.send( JSON.stringify(response.data) )
      })
      .catch(function (error) {
          console.log(error);
      });
    
    })()

})

// let refreshedGoogleApiCredentials;

// async function refreshGoogleApiCredentials(){

//   //Get refresh token
//   await getGoogleApiCredentials();
//   var refresh_token = googleApiCredentials.refresh_token;

//   //Get new access token using refresh token above

//   var config = {
//     method: 'POST',
//     url: 'https://www.googleapis.com/oauth2/v4/token?client_id=' + process.env.GOOGLE_API_CLIENT_ID + '&client_secret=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&refresh_token=' + refresh_token + '&grant_type=refresh_token',
//   };
//   axios(config)
//     .then(function (response) {
//         refreshedGoogleApiCredentials = response.data;
//         setTimeout(function(){
//           updateDBGoogleApiCredentials();
//         }, 1000);
//         return response;
//     })
//     .catch(function (error) {
//         console.log(error);
//     });

// }

// app.post('/refresh-google-api-credentials', (req, res) => {
//   ; (async () => {

//     await refreshGoogleApiCredentials();
//     setTimeout(function(){
//       res.send( refreshedGoogleApiCredentials )
//     }, 1000);
//   })()

// })

// setInterval(function(){
//     refreshGoogleApiCredentials();
// }, 1000 * 60)

app.post('/update-google-thermostat-temp', (req, res) => {
  ; (async () => {

          await getGoogleApiCredentials();
          setTimeout(function(){
            var accessToken = googleApiCredentials[0].access_token
            var coolCelsius = Number(req.body.coolCelsius);
            var data = {
                "command" : "sdm.devices.commands.ThermostatTemperatureSetpoint.SetCool",
                "params" : {
                "coolCelsius" : coolCelsius
                }
            };
            var config = {
              method: 'POST',
              url: 'https://smartdevicemanagement.googleapis.com/v1/enterprises/' + process.env.GOOGLE_PROJECT_ID + '/devices/AVPHwEur0KdKJ3AGRboj7oajio8QqdeOxS71e5_W6fGZ09Bf7-ipD31g_yLzW4bSAFZFqm3e3FAOOhCXFrlWhHPyrGTNJQ:executeCommand?access_token=' + accessToken,
              contentType: 'application/json; charset=utf-8',
              dataType: 'json',
              async: false,
              data: data
            };
            axios(config)
              .then(function (response) {
                  res.send( JSON.stringify(response.data) )
              })
              .catch(function (error) {
                  console.log(error);
              });
          }, 2000)
          
  })()

})

// async function updateDBGoogleApiCredentials(){

//   var data = JSON.stringify({
//     "dataSource": "aerial-control",
//     "database": "aerial-control",
//     "collection": "google-api-credentials",
//     "filter": {
//       "_id": { "$oid": process.env.GOOGLE_CREDENTIALS_COLLECTION_ID }
//     },
//     "update": {
//       "$set": {
//         "access_token": refreshedGoogleApiCredentials.access_token,
//         "last_update" : Date.now()
//       }
//     }
//   });
  
//   var config = {
//     method: 'POST',
//     url: 'https://data.mongodb-api.com/app/data-vefznnv/endpoint/data/v1/action/updateOne',
//     headers: {
//       'Content-Type': 'application/json',
//       'Access-Control-Request-Headers': '*',
//       'api-key': process.env.MONGO_API_KEY,
//       'Accept': 'application/ejson'
//     },
//     data: data
//   };
//   axios(config)
//     .then(function (response) {
//         console.log(JSON.stringify(response.data));
//     })
//     .catch(function (error) {
//         console.log(error);
//     });

// }

let myLocks = august.locks();
// setTimeout(function(){
//   console.log(myLocks);
// }, 4000)

app.post('/get-lock-status', (req, res) => {
  ; (async () => {
    let lockStatus = await august.status(process.env.YALE_LOCK_ID)
    res.send( JSON.stringify(lockStatus) )
  })()

})

app.post('/toggle-lock', (req, res) => {
  ; (async () => {
    let lockStatus = await august.status(process.env.YALE_LOCK_ID)
    if(lockStatus.state.locked){
      await august.unlock(process.env.YALE_LOCK_ID)
    } else {
      await august.lock(process.env.YALE_LOCK_ID)
    }
    let newLockStatus = await august.status(process.env.YALE_LOCK_ID)
    res.send( JSON.stringify(newLockStatus) )

  })()

})

app.get('/controller', checkLogin, (req, res) => {
  res.render('controller')
})

app.get('/rooms/backyard', checkLogin, (req, res) => {
  res.render('room')
})

// app.get('/device-dashboard', checkLogin, (req, res) => {
//     res.render('device-dashboard')
// })

app.get('/admin-dashboard', checkAdminLogin, (req, res) => {
  res.render('admin-dashboard')
})

app.post('/admin-login', (req, res) => {

    var username = req.body.username;
    var password = req.body.password;
    
    if(username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD){
      var adminData = req.session.admin_data = {
        'name' : 'Admin',
        'access_type' : 'master',
        'limitless' : true
      };
      res.send( JSON.stringify(adminData) )
    } else {
      async function someAsyncOperation() {
        try {
          await mongoose.connect("mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control", { useNewUrlParser: true, useUnifiedTopology: true });
      
          const userExists = await User.findOne({ email: username });

          if (userExists) {
            const plainTextPassword = password;
            const storedHash = userExists.password;
            bcrypt.compare(plainTextPassword, storedHash, (err, result) => {

                if (err) {
                    // Handle error during comparison
                    console.error('Error comparing passwords:', err);
                    return;
                }
            
                if (result === true) {
                    // Passwords match - authentication successful
                    var adminData = req.session.admin_data = userExists;
                    req.session.isAdmin = true;
                    req.session.isLoggedIn = true;

                    res.send( JSON.stringify(adminData) )
                } else {
                    res.send( JSON.stringify({ 'response' : 'Incorrect password.' }) )
                    // Passwords do not match - authentication failed
                    console.log('Incorrect password.');
                }
            });
          } else {
            res.send( JSON.stringify({ 'response' : 'Username not found.' }) )
          }
        } catch (error) {
            console.error('Error logging in:', error);
        }
      }
      
      // Calling the async function
      someAsyncOperation();
    }
})

app.post('/guest-login', (req, res) => {

  var reservationID = req.body.reservation_id;
  var reservationEmailOrPhone = req.body.email_or_phone;
  var foundValue = 0;

  ; (async () => {

    var options = {
      url: 'https://app.hosthub.com/api/2019-03-01/rentals/'+ process.env.SYNCBNB_PROPERTY_ID +'/calendar-events',
      method: 'GET',
      headers: {
        'Authorization': process.env.SYNCBNB_AUTH_CODE
      }
    };
  
   request(options, function (error, response, body) {
       if (!error) {
        var array = JSON.parse(body).data;

          for (var i = 0; i < array.length; i++) { 
              if (array[i].reservation_id == reservationID) { 
                foundValue = array[i];
                break;
              }
          }

          if(foundValue !== 0 && (reservationEmailOrPhone === process.env.TEST_EMAIL)){
            req.session.reservation_data = foundValue;
            res.send( JSON.stringify({ 'status_code' : '100', reservation_data : foundValue }) )
            return foundValue;
          }

          if(foundValue !== 0 && ((foundValue.guest_email === reservationEmailOrPhone) || (foundValue.guest_phone === reservationEmailOrPhone) )){
            function convertDates(date){
              var myDate = date.split("-");
              var newDate = new Date( myDate[0], myDate[1] - 1, myDate[2]);
              formattedDate = newDate.getTime() / 1000;
              return formattedDate;
            }
            
            let now = Date.now() / 1000;
            var startDate = convertDates(foundValue.date_from) + 12*3600;
            var endDate = convertDates(foundValue.date_to) + 11*3600;

            if (now >= startDate && now <= endDate){
              req.session.reservation_data = foundValue;
              res.send( JSON.stringify({ 'status_code' : '100', reservation_data : foundValue }) )

            } else if( now <= startDate ) {
              res.send( JSON.stringify({ 'status_code' : '110', 'status' : 'We found your reservation! But sadly its it\'s too early for checkin. Please try again later.' }) )
            }  else if(now >= endDate) {
              res.send( JSON.stringify({ 'status_code' : '120', 'status' : 'We found your reservation! But sadly its past the checkout date.' }) )
            }

          } else if(foundValue !== 0 && (foundValue.guest_email !== reservationEmailOrPhone && foundValue.guest_phone !== reservationEmailOrPhone)){
            res.send( JSON.stringify({ 'status_code' : '200', 'status' : 'Reservation found, but email or phone does not match. Please try another email or phone.' }) )
          } else if(foundValue === 0){
            res.send( JSON.stringify({ 'status_code' : '300', 'status' : 'Reservation not found.' }) )
          }

       } else {
          console.log(error);
       }
   })

  })()
})


app.post('/get-status', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Exterior Wall Lights')
  state = device.device_params.switch_state

  res.send( JSON.stringify(state) )

  })()
})

app.post('/get-entrance-light-status', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Entrance Light')
  state = device.device_params.switch_state
  res.send( JSON.stringify(state) )

  })()
})

app.post('/get-neon-status', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Exterior Wall Lights')
  state = device.device_params.switch_state

  res.send( JSON.stringify(state) )

  })()
})

app.post('/get-landscape-status', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Landscape Lights')
  state = device.device_params.switch_state

  res.send( JSON.stringify(state) )

  })()
})

app.post('/get-string-status', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('String Lights')
  state = device.device_params.switch_state

  res.send( JSON.stringify(state) )

  })()
})


app.post('/pool-led-status', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Pool LEDs')
  state = device.device_params.switch_state

  res.send( JSON.stringify(state) )

  })()
})


app.post('/smart-plug', (req, res) => {
    const wyze = new Wyze(options, logger)

  ; (async () => {
    let device, state, result

    // Get a Wyze Bulb by name and turn it off.
    device = await wyze.getDeviceByName('Exterior Wall Lights')
    state = device.device_params.switch_state

    if(state === 1){
        await wyze.plugTurnOff(device.mac, device.product_model)
    } else {
        await wyze.plugTurnOn(device.mac, device.product_model)
    }

    updatedDevice = await wyze.getDeviceByName('Exterior Wall Lights')
    
    res.send( updatedDevice )

    })()
})

app.post('/neon-light-switch', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Exterior Wall Lights')
  state = device.device_params.switch_state

  if(state === 1){
      await wyze.plugTurnOff(device.mac, device.product_model)
  } else {
      await wyze.plugTurnOn(device.mac, device.product_model)
  }

  updatedDevice = await wyze.getDeviceByName('Exterior Wall Lights')
  
  res.send( updatedDevice )

  })()
})


app.post('/landscape-light-switch', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Landscape Lights')
  state = device.device_params.switch_state

  if(state === 1){
      await wyze.plugTurnOff(device.mac, device.product_model)
  } else {
      await wyze.plugTurnOn(device.mac, device.product_model)
  }

  updatedDevice = await wyze.getDeviceByName('Landscape Lights')
  
  res.send( updatedDevice )

  })()
})

app.post('/string-light-switch', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('String Lights')
  state = device.device_params.switch_state

  if(state === 1){
      await wyze.plugTurnOff(device.mac, device.product_model)
  } else {
      await wyze.plugTurnOn(device.mac, device.product_model)
  }

  updatedDevice = await wyze.getDeviceByName('String Lights')
  
  res.send( updatedDevice )

  })()
})

app.post('/entrance-light-switch', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Entrance Light')
  state = device.device_params.switch_state

  if(state === 1){
      await wyze.wallSwitchPowerOff(device.mac, device.product_model)
  } else {
      await wyze.wallSwitchPowerOn(device.mac, device.product_model)
  }

  updatedDevice = await wyze.getDeviceByName('Entrance Light')
  
  res.send( updatedDevice )

  })()

})

app.post('/pool-led-switch', (req, res) => {
  const wyze = new Wyze(options, logger)

; (async () => {
  let device, state, result

  // Get a Wyze Bulb by name and turn it off.
  device = await wyze.getDeviceByName('Pool LEDs')
  state = device.device_params.switch_state

  if(state === 1){
      await wyze.wallSwitchPowerOff(device.mac, device.product_model)
  } else {
      await wyze.wallSwitchPowerOn(device.mac, device.product_model)
  }

  updatedDevice = await wyze.getDeviceByName('Pool LEDs')
  
  res.send( updatedDevice )

  })()
})

// Replace with your Roku device's IP address
const ROKU_IP = '192.168.68.106';

// A simple proxy endpoint for key presses
app.post('/roku-proxy/keypress/:key', async (req, res) => {
  const { key } = req.params;
  try {
    const rokuUrl = `http://${ROKU_IP}:8060/keypress/${key}`;
    await axios.post(rokuUrl);
    res.status(200).send(`Keypress sent to Roku: ${key}`);
  } catch (error) {
    res.status(500).send(`Failed to send command to Roku: ${error.message}`);
  }
});

// A new proxy endpoint for launching an app by ID
app.post('/roku-proxy/launch/:appId', async (req, res) => {
  const { appId } = req.params;
  try {
    const rokuUrl = `http://${ROKU_IP}:8060/launch/${appId}`;
    await axios.post(rokuUrl);
    res.status(200).send(`Launch command sent for app ID: ${appId}`);
  } catch (error) {
    res.status(500).send(`Failed to launch app: ${error.message}`);
  }
});

const RokuClient = require('roku-client');

async function findRokuDevices() {
  try {
    const clients = await RokuClient.discoverAll();
    if (clients.length > 0) {
      clients.forEach(client => {
        console.log(`- IP: ${client}`);
      });
      return clients;
    } else {
      console.log('No Roku devices found.');
    }
  } catch (error) {
    console.error('An error occurred during discovery:', error);
  }
}

app.post('/discover-roku-devices', async (req, res) => {
  res.send(findRokuDevices());
});


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})