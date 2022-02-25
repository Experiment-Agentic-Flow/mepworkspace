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
      username: 'taftester1+MEP1@trimbleautomation.com',
      password: 'hCFKjb0UyFevizjzVxQc661IgmhIlUIw',
      url: 'https://dev-services.trimbleplatform.ninja/',
    },
  },
};
exports.config = Object.assign(defaultConfig.config, stgConfig);
