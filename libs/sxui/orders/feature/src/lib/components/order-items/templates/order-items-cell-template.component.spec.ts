import { Component, Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import {
  createExtensionMethods,
  MEPCellNotificationOptions,
  MEPExtensionMethods,
  redCellNotificationOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';

import { OrderItemsCellTemplateComponent } from './order-items-cell-template.component';

let notificationOptions: MEPCellNotificationOptions;

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-data-grid-column
      dataField="orderItemQty"
      caption="Quantity"
      cellTemplate="orderItemsNotificationCellTemplate"
    ></dxi-data-grid-column>
    <mep-sxui-order-items-notification-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-sxui-order-items-notification-cell-template>
  </dx-data-grid> `,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      orderItemQty: 0,
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied = false;
}

@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
  standalone: false
})
export class MEPCellNotificationDirective {
  @Input() set notificationOption(value: MEPCellNotificationOptions) {
    notificationOptions = value;
  }
}

describe('OrderItemsCellTemplateComponent', () => {
  let component: WrapperComponent;
  let fixture: ComponentFixture<WrapperComponent>;

  beforeEach(
    waitForAsync(() => {
      notificationOptions = undefined;
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, OrderItemsCellTemplateComponent, MEPCellNotificationDirective],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(WrapperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the appropiate notification options', fakeAsync(() => {
    const fixtureWrapper = TestBed.createComponent(WrapperComponent);
    fixtureWrapper.componentInstance.extensionMethods = {
      showCellNotification: () => redCellNotificationOptions,
    };
    fixtureWrapper.detectChanges();
    tick(100);

    expect(notificationOptions).toEqual(redCellNotificationOptions);
  }));
});
