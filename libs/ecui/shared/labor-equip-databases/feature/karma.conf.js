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
      outputDir: '../../../../../testreports/ecui-shared-labor-equip-databases-feature',
      outputFile: 'ecui-shared-labor-equip-databases-feature.xml'
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/ecui-shared-labor-equip-databases-feature/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 82,
          branches: 70,
          functions: 83,
          lines: 83
        }
      }
    }
  });
};
