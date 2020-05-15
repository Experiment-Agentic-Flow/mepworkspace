/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

// Karma configuration file, see link for more information
// https://karma-runner.github.io/1.0/config/configuration-file.html

const { join } = require('path');
const getBaseKarmaConfig = require('../../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../../coverage/libs/teklamep/elementselector/shell'),
      thresholds: {
        emitWarning: false,
        global: {
          statements: 98,
          branches: 96,
          functions: 100,
          lines: 98
        }
      }
    }
  });
};
