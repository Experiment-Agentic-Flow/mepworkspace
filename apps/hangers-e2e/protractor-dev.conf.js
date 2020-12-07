// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
let devConfig = {
  allScriptsTimeout: 50000,
  jasmineNodeOpts: {
    defaultTimeoutInterval: 50000
  },
};
exports.config = Object.assign(defaultConfig.config, devConfig);
