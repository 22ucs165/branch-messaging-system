const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Message = sequelize.define('Message', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    customerName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    customerEmail: {
      type: DataTypes.STRING,
      allowNull: true
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    receivedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    urgentScore: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    urgentFlag: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    responded: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    responseBody: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    respondedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    assignedAgent: {
      type: DataTypes.STRING,
      allowNull: true
    },
    // Multi-agent/branch support
    branch: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: 'general'
    },
    status: {
      // PENDING, IN_PROGRESS, ANSWERED
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'PENDING'
    },
    lockOwnerId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    lockOwnerName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    lockExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'messages',
    timestamps: false
  });

  return Message;
};
