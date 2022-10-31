// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../testreports/hcui-content-providers-topaz-component-data-access',
      outputFile: 'hcui-content-providers-topaz-component-data-access.xml',
    },
    coverageReporter: {
      ...baseConfig.coverageReporter,
      dir: join(__dirname, '../../../../../testreports/hcui-content-providers-topaz-component-data-access/coverage'),
      check: {
        emitWarning: false,
        global: {
          statements: 100,
          branches: 98,
          functions: 100,
          lines: 100,
        },
      },
    },
  });
};
