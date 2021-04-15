// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      outputDir: '../../testreports/logger',
      outputFile: 'logger.xml',
      suite: '',
      useBrowserName: false,
      nameFormatter: undefined,
      classNameFormatter: undefined,
      properties: {},
      xmlVersion: null
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      reports: ['html', 'lcovonly', 'clover', 'text-summary'],
      'report-config': {
        html: {
          subdir: 'html'
        }
      },
      dir: join(__dirname, '../../testreports/logger/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 79,
          branches: 60,
          functions: 67,
          lines: 76
        }
      }
    },
    reporters: ['progress', 'junit', 'kjhtml', 'verbose']
  });
};
