// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../../../karma.conf');

module.exports = function (config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../../../../../testreports/shared-content-distributor-management-data-access',
      outputFile: 'shared-content-distributor-management-data-access.xml'
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../../../testreports/shared-content-distributor-management-data-access/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 100,
          //Lower threshold for mock data. it will change when connect to distributor real api
          branches: 87,
          functions: 100,
          lines: 100,
        }
      }
    },
  });
};
