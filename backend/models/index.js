const { Sequelize } = require('sequelize');
const path = require('path');

const dbFile = process.env.DATABASE_FILE || path.join(__dirname, '..', 'database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbFile,
  logging: false
});

const Message = require('./message')(sequelize);

module.exports = {
  sequelize,
  Message
};
