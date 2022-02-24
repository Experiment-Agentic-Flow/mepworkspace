// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
let devConfig = {
  allScriptsTimeout: 50000,
  jasmineNodeOpts: {
    defaultTimeoutInterval: 50000,
  },
  params: {
    credentials: {
      username: 'taftester1+MEP1@trimbleautomation.com',
      password: 'hCFKjb0UyFevizjzVxQc661IgmhIlUIw',
      url: 'https://dev-services.trimbleplatform.ninja/',
    },
  },
};
exports.config = Object.assign(defaultConfig.config, devConfig);
