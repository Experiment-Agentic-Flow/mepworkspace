// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../testreports/shared-user-interface-mep-grid',
      outputFile: 'shared-user-interface-mep-grid.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../testreports/shared-user-interface-mep-grid/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 98,
          branches: 94,
          functions: 95,
          lines: 100,
        },
      },
    },
  });
};
