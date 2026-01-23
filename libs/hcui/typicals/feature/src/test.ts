import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('./lib/typical-selection-base/typical-selection-base.component', () => {
  const { Component, Input } = require('@angular/core');

  @Component({
    selector: 'mep-typical-selection-base',
    template: '',
    standalone: true,
  })
  class MockTypicalSelectionBaseComponent {
    @Input() listClass: string;
    @Input() dataSource: any;
    @Input() typicalListSourceString: string;
    @Input() createButtonId: string;
    @Input() showListTooltip: boolean;
  }

  return {
    TypicalSelectionBaseComponent: MockTypicalSelectionBaseComponent,
  };
});

