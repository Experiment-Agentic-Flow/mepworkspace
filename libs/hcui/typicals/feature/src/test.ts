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

jest.mock('./lib/base/typical-selection-base-directive.component', () => {
  const { Directive, Input, Output, EventEmitter } = require('@angular/core');

  @Directive()
  class MockTypicalSelectionBaseDirective {
    @Input() itemIdsToAdd: string[] = [];
    @Output() createNewTypical = new EventEmitter<void>();
    existingTypicalItems?: any;

    protected loadTypicals = jest.fn();
    protected handleItemClick = jest.fn().mockReturnValue({
      typicalId: '123',
      itemIds: ['item1', 'item2'],
    });
    protected onTypicalSelected = jest.fn();
  }

  return {
    TypicalSelectionBaseDirective: MockTypicalSelectionBaseDirective,
  };
});
