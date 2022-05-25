import { Component, Directive, Input } from '@angular/core';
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

@Directive({
  selector: '[mepCellNotification]',
  exportAs: 'mepCellNotification',
})
export class MEPCellNotificationDirective {
  @Input() set notificationOption(value: MEPCellNotificationOptions) {
    notificationOptions = value;
  }
}

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column
      dataField="orderItemQty"
      caption="Qunatity"
      cellTemplate="orderItemsNotificationCellTemplate"
    ></dxi-column>
    <mep-sxui-order-items-notification-cell-template
      [mepCellNotification]
      [extesionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-sxui-order-items-notification-cell-template>
  </dx-data-grid> `,
})
class WrapperComponent {
  dataSource = [
    {
      orderItemQty: 0,
    },
  ];
  extesionMethods: MEPExtensionMethods;
  isGroupingApplied = false;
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
    fixtureWrapper.componentInstance.extesionMethods = {
      showCellNotification: () => redCellNotificationOptions,
    };
    fixtureWrapper.detectChanges();
    tick(100);

    console.log(fixtureWrapper.componentInstance.extesionMethods.showCellNotification);

    expect(notificationOptions).toEqual(redCellNotificationOptions);
  }));
});
