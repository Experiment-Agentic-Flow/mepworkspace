import { Component } from '@angular/core';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

// Mock Typicals components used as direct class references in production code
@Component({
  selector: 'mep-typical-context-menu',
  template: '',
  standalone: true,
})
class MockTypicalContextMenuComponent {}

@Component({
  selector: 'mep-typical-dropdown',
  template: '',
  standalone: true,
})
class MockTypicalDropdownComponent {}

jest.mock('@hcworkspace/hcui/takeoff/typicals/feature', () => {
  return {
    TypicalContextMenuComponent: MockTypicalContextMenuComponent,
    TypicalDropdownComponent: MockTypicalDropdownComponent,
  };
});
