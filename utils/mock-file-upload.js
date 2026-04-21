const fs = require('fs');
const path = require('path');

const uploadConnection = {
  upload: function(params, callback) {
    console.log("Mock Local Upload executed - writing to disk");
    const destPath = path.join(__dirname, '..', 'src', 'images', 'produce_images', params.Key);
    fs.mkdir(path.dirname(destPath), { recursive: true }, (err) => {
       if (err) return callback(err);
       fs.writeFile(destPath, params.Body, (err) => {
         callback(err, { Location: params.Key || "mock-location" });
       });
    });
  }
};

const getUploadParams = function (bucket, contentType, buffer_data, acl, filename) {
  return { Key: filename, Body: buffer_data };
};

const resolveFilenames = function (filename, extension) {
  filename = filename.toLowerCase();
  const fullUrl = '/images/produce_images/' + filename + extension;
  return {
    filename: filename + extension,
    fileUrl: fullUrl,
  };
};

module.exports = { uploadConnection, getUploadParams, resolveFilenames };
