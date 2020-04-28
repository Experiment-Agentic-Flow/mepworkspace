// Protractor configuration file, see link for more information
// https://github.com/angular/protractor/blob/master/lib/config.ts

const defaultConfig = require('./protractor.conf.js');
const { getExtension } = require('chrome-modheader');
let localConfig = {
  capabilities: {
    chromeOptions: {
      browserName: 'chrome',
      extensions: [getExtension()]
    }
  },
  params: {
    credentials: {
      username: 'test_oh@test.test',
      password: 'Trimble2018!',
      authorizationToken: `Basic NE80cnBVT2JfRFA0VFhpUGlNTGJNQUV3c0JjYTpMdUdGX0FRNERMZ0t4VDFuSlpKSUNEVGZlZW9h`,
      url: 'https://identity.trimble.com/'
    }
  }
};
exports.config = Object.assign(defaultConfig.config, localConfig);
