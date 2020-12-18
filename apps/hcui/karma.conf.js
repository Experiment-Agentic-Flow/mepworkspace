// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      outputDir: '../../testreports',
      outputFile: 'hcui.xml',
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
      dir: join(__dirname, '../../testreports/hcui/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 96,
          branches: 90,
          functions: 94,
          lines: 96
        }
      }
    },
    reporters: ['progress', 'junit', 'kjhtml']
  });
};
