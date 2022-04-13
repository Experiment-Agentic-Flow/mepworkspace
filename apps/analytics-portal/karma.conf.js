/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    junitReporter: {
      ...baseConfig.junitReporter,
      outputDir: '../../testreports/mep-content-portal',
      outputFile: 'mep-content-portal.xml',
    },
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../testreports/mep-content-portal/coverage'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 75,
          branches: 60,
          lines: 75
        }
      }
    }
  });
};