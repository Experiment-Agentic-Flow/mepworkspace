// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig('hcui/content-provider/building-data/feature');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/hcui-content-provider-building-data-feature/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 95,
          branches: 98,
          functions: 85,
          lines: 98
        }
      }
    }
  });
};
