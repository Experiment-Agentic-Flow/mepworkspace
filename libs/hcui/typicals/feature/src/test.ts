import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('./lib/typical-list/typical-list.component', () => {
  const { Component, Input } = require('@angular/core');

  @Component({
    selector: 'mep-typical-list',
    template: '',
    standalone: true,
  })
  class MockTypicalListComponent {
    @Input() listClass: string;
    @Input() dataSource: any;
    @Input() typicalListSourceString: string;
    @Input() createButtonId: string;
  }

  return {
    TypicalListComponent: MockTypicalListComponent,
  };
});

jest.mock('./lib/base/base-typical.component', () => {
  const { Directive, Input, Output, EventEmitter } = require('@angular/core');

  @Directive()
  class MockBaseTypicalComponent {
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
    BaseTypicalComponent: MockBaseTypicalComponent,
  };
});
