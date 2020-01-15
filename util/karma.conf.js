/*!
 * Copyright (c) Trimble Inc. All rights reserved.
 */

/**
 * Karma configuration file, see link for more information
 * https://karma-runner.github.io/1.0/config/configuration-file.html
 */

const { join } = require('path');
const getBaseKarmaConfig = require('../../../karma.conf');

module.exports = function(config) {
  const baseConfig = getBaseKarmaConfig();
  config.set({
    ...baseConfig,
    coverageIstanbulReporter: {
      ...baseConfig.coverageIstanbulReporter,
      dir: join(__dirname, '../../../coverage/libs/es/util'),
      // TO_DO_RAI check if all our code has it
      thresholds: {
        emitWarning: false,
        global: {
          statements: 100,
          branches: 88,
          functions: 100,
          lines: 100
        }
      }
    }
  });
};
