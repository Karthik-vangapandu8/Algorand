const Sequelize = require('sequelize');
module.exports = function (sequelize, DataTypes) {
  return sequelize.define(
    'FoodprintTransport',
    {
      pk: {
        autoIncrement: true,
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
      },
      harvest_logid: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      supplierproduce: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transport_logid: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transporter_name: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      vehicle_number: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transport_quantity: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transport_TimeStamp: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      transport_CaptureTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      transport_Description: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transport_BlockchainHashID: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transport_BlockchainHashData: {
        type: DataTypes.STRING(2000),
        allowNull: true,
      },
      transport_bool_added_to_blockchain: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transport_added_to_blockchain_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      transport_added_to_blockchain_by: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transport_blockchain_uuid: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      blockchain_explorer_url: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      transport_user: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      logdatetime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      tableName: 'foodprint_transport',
      timestamps: false,
      indexes: [
        {
          name: 'foodprint_transport_PRIMARY',
          unique: true,
          using: 'BTREE',
          fields: [{ name: 'pk' }],
        },
      ],
    }
  );
};
