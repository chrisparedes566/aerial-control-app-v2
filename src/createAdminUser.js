// scripts/createRootAdmin.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
//const { User } = require('../src/models/mongo_user_schema.js');
const User = require('../src/models/mongo_user_schema.js'); // Correct import
const dotenv = require('dotenv');

dotenv.config();


const createRootAdmin = async () => {
    try {

    await mongoose.connect("mongodb+srv://aerial-control-admin:Chris6964549$$$@aerial-control.4egpsaf.mongodb.net/aerial-control", { useNewUrlParser: true, useUnifiedTopology: true });

    const adminExists = await User.findOne({ email: 'chrisparedes566@gmail.com' });

    if (adminExists) {
      console.log('Root admin already exists.');
      return;
    }

    const salt = await bcrypt.genSalt(10).then(function(){});
    const hashedPassword = await bcrypt.hash('verySecurePassword123', salt);

    const rootAdmin = new User({
      email: 'chrisparedes566@gmail.com',
      password: await hashedPassword,
      firstName: 'Christopher',
      lastName: 'Paredes',
      phoneNumber: '+1 786-566-1531',
      role: 'landlord',
      isActive: true,
    });

    console.log(hashedPassword);

    await rootAdmin.save();
    console.log('Root admin account created successfully.');
  } catch (error) {
    console.error('Error creating root admin:', error);
  } finally {
    mongoose.disconnect();
  }
};

createRootAdmin();