require('dotenv').config(); // Load environment variables from .env file
const { Sequelize } = require('sequelize');

// Create a new Sequelize instance using environment variables
const sequelize = new Sequelize(
  process.env.DB_NAME, // Database name
  process.env.DB_USERNAME, // Database username
  process.env.DB_PASSWORD, // Database password
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
  }
);

// Function to connect to the database
let connectDB = async () => {
  try {
    await sequelize.authenticate();
    // Log which database/host the server connected to (do not log passwords)
    console.log('Connection has been established successfully.');
    console.log(`DB connected: ${process.env.DB_NAME} @ ${process.env.DB_HOST}`);
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

module.exports = connectDB;
