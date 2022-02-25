// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
let prodConfig = {
  allScriptsTimeout: 200000,
  jasmineNodeOpts: {
    defaultTimeoutInterval: 100000,
  },
  params: {
    credentials: {
      username: 'taftester2+MEP2@trimbleautomation.com',
      password: '1gx6XBKD1j4AMXIce9r7ULaEqNaDyIP0',
      url: 'https://services.trimbleplatform.com/',
    },
  },
};
exports.config = Object.assign(defaultConfig.config, prodConfig);
