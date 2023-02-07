// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig('hcui/takeoff/library/feature');
  config.set({
    ...baseConfig,
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/hcui-takeoff-library-feature/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 94,
          branches: 100,
          functions: 86,
          lines: 94,
        },
      },
    },
  });
};
