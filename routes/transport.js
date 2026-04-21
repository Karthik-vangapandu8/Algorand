var express = require('express');
var router = express.Router();
const { check, validationResult } = require('express-validator');
const uuidv4 = require('uuid/v4');
var moment = require('moment'); //datetime
var ROLES = require('../utils/roles');
var QRCode = require('qrcode');
var initModels = require('../models/init-models');
var sequelise = require('../config/db/db_sequelise');
const CUSTOM_ENUMS = require('../utils/enums');
var models = initModels(sequelise);

function getTransportSqlSearchCondition(user) {
  let sql_search_condition = {
    where: {
      transport_user: user.email,
    },
    order: [['pk', 'DESC']],
  };

  if (user.role === ROLES.Admin || user.role === ROLES.Superuser) {
    sql_search_condition = {
      order: [['pk', 'DESC']],
    };
  }
  return sql_search_condition;
}

/* GET transport page. */
router.get(
  '/',
  require('connect-ensure-login').ensureLoggedIn({ redirectTo: '/app/auth/login' }),
  function (req, res) {
      const sql_search_condition = getTransportSqlSearchCondition(req.user);

      models.FoodprintTransport.findAll(sql_search_condition)
        .then(async rows => {
          models.FoodprintHarvest.findAll({
            attributes: [
              'harvest_logid',
              'supplierproduce',
              'harvest_quantity',
              'harvest_unitOfMeasure',
              'harvest_TimeStamp',
            ],
            order: [['pk', 'DESC']],
          })
            .then(async harvest_rows => {
              res.render('transportlogbook', {
                page_title: 'FoodPrint - Transport Logbook',
                data: rows,
                harvest_data: harvest_rows,
                user: req.user,
                page_name: 'transportlogbook',
              });
            })
            .catch(err => {
              req.flash('error', err.message);
              res.redirect('/app/transport');
            });
        })
        .catch(err => {
          req.flash('error', err.message);
          res.redirect('/app/transport');
        });
  }
);

//route for insert data
router.post('/save', function (req, res) {
      let harvest_logid_uuid = req.body.viewmodal_harvest_logidSelect;
      let transport_logid_uuid = uuidv4();
      let transport_TimeStamp = moment(new Date(req.body.viewmodal_transport_TimeStamp)).format('YYYY-MM-DD HH:mm:ss');
      let transport_CaptureTime = moment(new Date()).format('YYYY-MM-DD HH:mm:ss');
      let logdatetime = moment(new Date()).format('YYYY-MM-DD HH:mm:ss');

      //access req.body variables
      let req_supplierproduce = req.body.viewmodal_supplierproduce || 'BGSM_TraceableCrop';
      let transporter_name = req.body.viewmodal_transporter_name || 'Generic Transporter';
      let vehicle_number = req.body.viewmodal_vehicle_number || 'Unknown Vehicle';
      let transport_quantity = req.body.viewmodal_transport_quantity;
      let transport_Description = req.body.viewmodal_transport_Description || 'Transporting Produce safely';
      let req_email = req.user.email;

      let data = {
        harvest_logid: harvest_logid_uuid,
        transport_logid: transport_logid_uuid,
        supplierproduce: req_supplierproduce, 
        transporter_name: transporter_name,
        vehicle_number: vehicle_number,
        transport_quantity: transport_quantity,
        transport_TimeStamp: transport_TimeStamp,
        transport_CaptureTime: transport_CaptureTime,
        transport_Description: transport_Description,
        transport_bool_added_to_blockchain: 'false', 
        transport_added_to_blockchain_by: '-',
        transport_blockchain_uuid: '-', 
        transport_user: req_email, 
        logdatetime: logdatetime,
      };

      try {
        models.FoodprintTransport.create(data)
          .then(_ => {
            console.log('Add transport entry successful');
            req.flash('success', 'New Transport entry added successfully! ID = ' + transport_logid_uuid);
            res.redirect('/app/transport');
          })
          .catch(err => {
            req.flash('error', err.message);
            res.redirect('/app/transport');
          });
      } catch (e) {
         console.log('Error', e);
         req.flash('error', 'Error allocating Transport entry');
         res.redirect('/app/transport');
      }
});

module.exports = router;
