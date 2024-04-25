/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ConduitHangerTabComponent } from './conduit-hanger-tab.component';

describe('ConduitHangerTabComponent', () => {
  let component: ConduitHangerTabComponent;

  beforeEach(() => {
    component = new ConduitHangerTabComponent();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('loadData', () => {
    it('should load data correctly', () => {
      component.loadData();

      expect(component.content.length).toBe(3);
      expect(component.content[0].name).toBe('Attributes');
      expect(component.content[1].name).toBe('Placement');
      expect(component.content[2].name).toBe('Nominal Sizes');
    });
  });

  describe('titleClick', () => {
    it('should handle title click', () => {
      const spy = jest.spyOn(component, 'titleClick');
      const event = {};

      component.titleClick(event);

      expect(spy).toHaveBeenCalledWith(event);
    });
  });
});
