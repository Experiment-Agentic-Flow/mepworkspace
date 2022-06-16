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
      outputDir: '../../../../testreports/shared-legacy-ui',
      outputFile: 'shared-legacy-ui.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      reports: ['html', 'lcovonly', 'clover', 'text-summary'],
      'report-config': {
        html: {
          subdir: 'html',
        },
      },
      dir: join(__dirname, '../../../../testreports/shared-legacy-ui/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 98,
          branches: 89,
          functions: 96,
          lines: 98,
        },
      },
    },
  });
};
