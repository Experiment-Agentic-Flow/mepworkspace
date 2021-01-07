// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getKarmaConfig = require('../../../../../karma.conf');

module.exports = function(config) {
  console.log(config);
  console.log('-----------------------------------------------');
  const baseConfig = getKarmaConfig();
  config.set({
    ...baseConfig,

    junitReporter: {
      //...baseConfig.junitReporter,
      outputDir: join(__dirname, '../../../../../testreports'),
      outputFile: 'teklamep-shared-utils-user-config.xml'
    },
    coverageIstanbulReporter: {
      // ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../testreports/teklamep-shared-utils-user-config/coverage')
    }
  });
};
