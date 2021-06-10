// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
let localConfig = {
  allScriptsTimeout: 200000,
  jasmineNodeOpts: {
    defaultTimeoutInterval: 100000,
  },
  params: {
    credentials: {
      username: 'test_email@mailinator.com',
      password: 'Welcome12345!',
      url: 'https://dev-services.trimbleplatform.ninja/',
    },
  },
};
exports.config = Object.assign(defaultConfig.config, localConfig);
