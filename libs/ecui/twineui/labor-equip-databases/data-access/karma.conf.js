// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../testreports/ecui-labor-equip-databases-data-access',
      outputFile: 'ecui-labor-equip-databases-data-access.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/ecui-labor-equip-databases-data-access/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 96,
          branches: 88,
          functions: 92,
          lines: 97
        }
      }
    }
  });
};
