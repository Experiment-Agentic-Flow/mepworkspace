/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ConduitHangerAttributesComponent } from './conduit-hanger-attributes.component';

describe('ConduitHangerAttributesComponent', () => {
  let component: ConduitHangerAttributesComponent;

  beforeEach(() => {
    component = new ConduitHangerAttributesComponent();
  });

  it('should toggle projectDataEnabled to true when switchClick is called and projectDataEnabled is initially false', () => {
    component.projectDataEnabled = false;
    component.switchClick();
    expect(component.projectDataEnabled).toBe(true);
  });

  it('should toggle projectDataEnabled to false when switchClick is called and projectDataEnabled is initially true', () => {
    component.projectDataEnabled = true;
    component.switchClick();
    expect(component.projectDataEnabled).toBe(false);
  });
});
