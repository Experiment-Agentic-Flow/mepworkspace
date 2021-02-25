// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
let prodConfig = {
  allScriptsTimeout: 50000,
  suites: {
    specs: ['./src/**/*.e2e-spec.ts'],
  },
  jasmineNodeOpts: {
    defaultTimeoutInterval: 50000
  },
  baseUrl: 'http://localhost:4200',
  params: {
    // test parameters go here
  }
};
exports.config = Object.assign(defaultConfig.config, prodConfig);
