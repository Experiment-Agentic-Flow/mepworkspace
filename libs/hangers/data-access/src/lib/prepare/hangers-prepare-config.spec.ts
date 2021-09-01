/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HangersPrepareConfigurator } from './hangers-prepare-config';

describe('PrepareConfigurator', () => {
  it('should create prepare configurator', () => {
    const configurator = new HangersPrepareConfigurator(null);
    expect(configurator).toBeTruthy();
  });
});
