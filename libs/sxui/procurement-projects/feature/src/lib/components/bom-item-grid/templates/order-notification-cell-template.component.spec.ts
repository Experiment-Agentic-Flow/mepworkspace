import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { OrderNotificationCellTemplateComponent } from './order-notification-cell-template.component';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="orders" caption="Order #" cellTemplate="orderNotificationCellTemplate"></dxi-column>
    <mep-order-notification-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-order-notification-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      orders: [{ id: '1' }, { id: '2' }],
    },
  ];
  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('OrderNotificationCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule],
        declarations: [WrapperComponent, OrderNotificationCellTemplateComponent],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should have data test tags for order notification cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;

    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toEqual('orders');
  }));

  it('should show number orders assoicated with individual bom line', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const orderNotificationImg = cellTemplate.querySelector('img') as HTMLImageElement;

    expect(orderNotificationImg.src).toContain('assets/images/ordered-notification.svg');
    expect(orderNotificationImg.className).toEqual('order-icon-notification');
  }));

  it('should show number orders assoicated with individual bom line', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const noOfOrder = cellTemplate.querySelector('a') as HTMLAnchorElement;

    expect(noOfOrder.innerText.trim()).toEqual('2');
    expect(noOfOrder.className).toEqual('order-number-notification');
  }));
});
