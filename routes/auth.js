var express = require('express');
var router = express.Router();
const { ethers } = require('ethers');
var passport = require('passport');
var ROLES = require('../utils/roles');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

var initModels = require('../models/init-models');
var sequelise = require('../config/db/db_sequelise');

var models = initModels(sequelise);


const {
  getUploadParams,
  resolveFilenames,
  uploadConnection,
} = require('../utils/mock-file-upload');
const { getMimeType } = require('../utils/image_mimetypes');
const uuidv4 = require('uuid/v4');

const BucketName = process.env.DO_BUCKET_NAME;

// Twilio removed

/* Render Login page. */
router.get('/login', function (req, res) {
  if (req.user) {
    res.redirect('/');
  } else {
    res.render('login', { title: 'FoodPrint - User Login', user: req.user, page_name: 'login' });
  }
});

/* Process Web3 Nonce Request */
router.post('/nonce', function(req, res) {
  var walletAddress = req.body.walletAddress;
  var role = req.body.role || 'Farmer'; // Default to Farmer if none chosen

  if (!walletAddress) {
    return res.status(400).json({ error: 'Wallet address is required.' });
  }

  var db = require('../config/passport/localdb');
  
  db.users.addOrFindUserByWallet(walletAddress, role, function(err, user) {
    if (err || !user) {
      return res.status(500).json({ error: 'Error generating user profile.' });
    }
    
    // Return the nonce to the client for signing
    return res.json({ nonce: user.nonce });
  });
});

/* Process Web3 Signature Verification and Login */
router.post('/verify-signature', function(req, res, next) {
  var walletAddress = req.body.walletAddress;
  var signature = req.body.signature;

  if (!walletAddress || !signature) {
    return res.status(400).json({ error: 'Wallet address and signature are required.' });
  }

  var db = require('../config/passport/localdb');
  
  db.users.findByWalletAddress(walletAddress, function(err, user) {
    if (err || !user) {
      return res.status(401).json({ error: 'User not found.' });
    }

    try {
      // The message that was signed
      var message = `Sign this message to authenticate with FoodPrint.\nNonce: ${user.nonce}`;
      
      // Verify signature
      var recoveredAddress = ethers.utils.verifyMessage(message, signature);
      
      if (recoveredAddress.toLowerCase() === walletAddress.toLowerCase()) {
        // Update nonce to prevent replay attacks
        db.users.updateNonce(user.id, function() {});
        
        // Pass to Passport cleanly
        req.login(user, function(err) {
          if (err) { return res.status(500).json({ error: err.message }); }
          
          return res.json({ success: true, redirectUrl: '/' });
        });
      } else {
        return res.status(401).json({ error: 'Invalid signature.' });
      }
    } catch (e) {
      return res.status(401).json({ error: 'Signature verification failed.', details: e.message });
    }
  });
});

/* Logout. */
router.get('/logout', function (req, res) {
    req.logout(function(err) {
        if (err) {
            return next(err);
        }
        req.flash('success', 'You are now logged out.');
        res.redirect('/app/auth/login');
    });
});

module.exports = router;
