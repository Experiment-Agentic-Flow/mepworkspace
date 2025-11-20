// This file is required by Jest and loads recursively all the .spec and framework files

import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';
import '@hcworkspace/ecui/utils-common';

setupZoneTestEnv();
