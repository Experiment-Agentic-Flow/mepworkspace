// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
let devConfig = {
  allScriptsTimeout: 500000,
  jasmineNodeOpts: {
    showColors: true,
    defaultTimeoutInterval: 100000,
    print: function() {}
  },
  params: {
    credentials: {
      username: 'test_oh@test.test',
      password: 'Trimble2018!',
      authorizationToken: `Basic Sl9YZkNocDVaYWVrcmZEdzRxemc4YmtEUE9zYTp5MWNxYlJsZ21yV2xvNTNSd0w3Z2dFZnFMSGth`,
      url: 'https://identity-stg.trimble.com/'
    }
  }
};
exports.config = Object.assign(defaultConfig.config, devConfig);
