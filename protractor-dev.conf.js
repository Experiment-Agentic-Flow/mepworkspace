// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
let devConfig = {
  allScriptsTimeout: 30000,
  params: {
    credentials: {
      username: 'test_oh@test.test',
      password: 'Trimble2018!',
      authorizationToken: `Basic NE80cnBVT2JfRFA0VFhpUGlNTGJNQUV3c0JjYTpMdUdGX0FRNERMZ0t4VDFuSlpKSUNEVGZlZW9h`,
      url: 'https://identity.trimble.com/'
    }
  }
};
// function name(params) {
//   console.log(defaultConfig);
//   return Object.assign(defaultConfig.config, devConfig);
//   defaultConfig.config.allScriptsTimeout
// }
// console.log(defaultConfig);
// defaultConfig.config.allScriptsTimeout = 30000;
exports.config = Object.assign(defaultConfig.config, devConfig);
