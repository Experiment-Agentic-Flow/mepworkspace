/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HangersPrepareConfigurator } from './hangers-prepare-config';

describe('SWPrepareConfigurator', () => {
  it('should create prepare configurator', () => {
    const configurator = new HangersPrepareConfigurator(null);
    expect(configurator).toBeTruthy();
  });
});
