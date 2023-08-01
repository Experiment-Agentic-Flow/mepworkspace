// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig('sxui/manage-contractors/feature');

  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      check: {
        emitWarning: false,
        global: {
          statements: 100,
          branches: 100,
          functions: 100,
          lines: 100,
        },
      },
    },
    files: [
      { pattern: 'assets/images/*.*', watched: true, included: true, served: true },
    ],
    proxies: {
      "/assets/images/user.svg": "user.svg",
      "/assets/images/location.svg": "location.svg",
      "/assets/images/contact.svg": "contact.svg",
      "/assets/images/edit.svg": "edit.svg",
      "/assets/images/assign.svg": "assign.svg",
      "/assets/images/file-upload.svg": "file-upload.svg",
      "/assets/images/download.svg": "download.svg",
   }
  });
};
