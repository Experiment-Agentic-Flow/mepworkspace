// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig('hcui/content-provider/item-library/feature');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/hcui-content-provider-item-library-feature/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 96,
          branches: 98,
          functions: 90,
          lines: 98
        }
      }
    }
  });
};
