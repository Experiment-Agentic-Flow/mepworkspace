// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...base.junitReporter,
      outputDir: '../../testreports/adminpicklist',
      outputFile: 'adminpicklist.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,reports: ['html', 'lcovonly', 'clover', 'text-summary'],
      dir: join(__dirname, '../../testreports/adminpicklist/coverage'),
      'report-config': {
        html: {
          subdir: 'html'
        }
      },
      thresholds: {
        emitWarning: false,
        global: {
          statements: 90,
          branches: 90,
          functions: 90,
          lines: 90
        }
      }
    }
  });
};
