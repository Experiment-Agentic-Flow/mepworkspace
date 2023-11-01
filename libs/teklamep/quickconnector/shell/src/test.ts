/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import '@angular/localize/init';

import 'zone.js';

import 'zone.js/testing';
import { getTestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
(window as any).process = { env: { DEBUG: undefined } };

// First, initialize the Angular testing environment.
getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
