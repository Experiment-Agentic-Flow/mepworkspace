
/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { getJestProjects } from '@nx/jest';

export default {

  //TO DO: uncomment this line for debug mode 
  //projects: getJestProjects(),

  preset: 'jest-preset-angular',
  automock: false,
  testMatch: ['**/+(*.)+(spec).+(ts)'],
  collectCoverage: true,
  coverageReporters: ['html', 'lcovonly', 'clover', 'text-summary'],
};
