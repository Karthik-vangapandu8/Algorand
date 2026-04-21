require('dotenv').config();
var records = [
  {
    id: 1,
    username: 'adminjack',
    password: process.env.USER1_PASSWORD,
    displayName: 'Admin Jack',
    prefs: [{ value: 'adminjack@example.com' }],
    email: 'adminjack@example.com',
    role: 'Admin',
  },
  {
    id: 2,
    username: 'marketjenny',
    password: process.env.USER2_PASSWORD,
    displayName: 'Market Jenny',
    prefs: [{ value: 'marketjenny@example.com' }],
    email: 'marketjenny@example.com',
    role: 'Market',
  },
  {
    id: 3,
    username: 'farmerbrown',
    password: process.env.USER3_PASSWORD,
    displayName: 'Farmer Brown ',
    prefs: [{ value: 'farmerbrown@example.com' }],
    email: 'farmerbrown@example.com',
    role: 'Farmer',
  },
  {
    id: 4,
    username: 'consumerjill',
    password: process.env.USER4_PASSWORD,
    displayName: 'Consumer Jill',
    prefs: [{ value: 'consumerjill@example.com' }],
    email: 'consumerjill@example.com',
    role: 'Consumer',
  },
  {
    id: 5,
    username: 'superuserjulz',
    password: process.env.USER5_PASSWORD,
    displayName: 'Super User Julz',
    prefs: [{ value: 'superuserjulz@example.com' }],
    email: 'superuserjulz@example.com',
    role: 'Superuser',
  },
  {
    id: 6,
    username: 'buyerman',
    password: process.env.USER6_PASSWORD,
    displayName: 'Buyer Man',
    prefs: [{ value: 'buyerman@example.com' }],
    email: 'buyerman@example.com',
    role: 'Buyer',
  },
  {
    id: 7,
    username: 'sellerman',
    password: process.env.USER7_PASSWORD,
    displayName: 'Seller Man',
    prefs: [{ value: 'sellerman@example.com' }],
    email: 'sellerman@example.com',
    role: 'Seller',
  },
];

exports.findById = function (id, cb) {
  process.nextTick(function () {
    var idx = id - 1;
    if (records[idx]) {
      cb(null, records[idx]);
    } else {
      cb(new Error('User ' + id + ' does not exist'));
    }
  });
};

exports.findByUsername = function (username, cb) {
  process.nextTick(function () {
    for (var i = 0, len = records.length; i < len; i++) {
      var record = records[i];
      if (record.username === username) {
        return cb(null, record);
      }
    }
    return cb(null, null);
  });
};

exports.addUser = function(username, password, email, role, cb) {
  var newId = records.length > 0 ? records[records.length - 1].id + 1 : 1;
  var newUser = {
    id: newId,
    username: username,
    password: password,
    displayName: username,
    prefs: [{ value: email }],
    email: email,
    role: role
  };
  records.push(newUser);
  return cb(null, newUser);
};

exports.addOrFindUserByPhone = function(phone, role, meta, cb) {
  process.nextTick(function () {
    const phoneUsername = 'user_' + phone;
    for (var i = 0, len = records.length; i < len; i++) {
      var record = records[i];
      if (record.username === phoneUsername) {
        return cb(null, record);
      }
    }
    
    var newId = records.length > 0 ? records[records.length - 1].id + 1 : 1;
    var finalDisplayName = meta.loginName || 'Phone ' + phone;
    if (role === 'Market' && meta.loginShop) {
      finalDisplayName += ' (' + meta.loginShop + ')';
    }
    
    var newUser = {
      id: newId,
      username: phoneUsername,
      password: 'otp_mocked_password', 
      displayName: finalDisplayName,
      prefs: [{ value: phone + '@agri.network' }],
      email: phone + '@agri.network',
      role: role || 'Farmer',
      meta: meta // Store full meta so it can be queried later
    };
    records.push(newUser);
    return cb(null, newUser);
  });
};

exports.findByWalletAddress = function(walletAddress, cb) {
  process.nextTick(function () {
    const lowerWallet = walletAddress.toLowerCase();
    for (var i = 0, len = records.length; i < len; i++) {
      var record = records[i];
      if (record.walletAddress && record.walletAddress.toLowerCase() === lowerWallet) {
        return cb(null, record);
      }
    }
    return cb(null, null);
  });
};

exports.addOrFindUserByWallet = function(walletAddress, role, cb) {
  process.nextTick(function () {
    const lowerWallet = walletAddress.toLowerCase();
    for (var i = 0, len = records.length; i < len; i++) {
      var record = records[i];
      if (record.walletAddress && record.walletAddress.toLowerCase() === lowerWallet) {
        return cb(null, record);
      }
    }
    
    var newId = records.length > 0 ? records[records.length - 1].id + 1 : 1;
    var walletUsername = 'web3_' + lowerWallet.slice(2, 8);
    
    // Generate a secure random nonce
    var crypto = require('crypto');
    var initNonce = crypto.randomBytes(16).toString('hex');
    
    var newUser = {
      id: newId,
      username: walletUsername,
      password: 'web3_mocked_password', 
      displayName: 'Wallet ' + lowerWallet.slice(0, 6) + '...' + lowerWallet.slice(-4),
      prefs: [{ value: walletUsername + '@agri.network' }],
      email: walletUsername + '@agri.network',
      role: role || 'Farmer',
      walletAddress: lowerWallet,
      nonce: initNonce
    };
    records.push(newUser);
    return cb(null, newUser);
  });
};

exports.updateNonce = function(id, cb) {
  process.nextTick(function () {
    var idx = id - 1;
    if (records[idx]) {
      var crypto = require('crypto');
      records[idx].nonce = crypto.randomBytes(16).toString('hex');
      return cb(null, records[idx]);
    } else {
      return cb(new Error('User ' + id + ' does not exist'));
    }
  });
};
