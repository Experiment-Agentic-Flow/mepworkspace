// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
let stgConfig = {
  allScriptsTimeout: 200000,
  jasmineNodeOpts: {
    defaultTimeoutInterval: 100000,
  },
  params: {
    credentials: {
      username: 'taftester2+MEP2@trimbleautomation.com',
      password: 'XKrmTRK9yx3Q2jYvRfqyUXU74B5srQTh',
      url: 'https://dev-services.trimbleplatform.ninja/',
    },
  },
};
exports.config = Object.assign(defaultConfig.config, stgConfig);
