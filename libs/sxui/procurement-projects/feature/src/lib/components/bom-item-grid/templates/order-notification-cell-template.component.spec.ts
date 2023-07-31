import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { BomBreadcrumbsService } from '../../../services/bom-breadcrumbs.service';
import { OrderNotificationCellTemplateComponent } from './order-notification-cell-template.component';
import { RouterTestingModule } from '@angular/router/testing';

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
      orders: [{ orderId: '1' }, { orderId: '2' }],
    },
  ];

  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('OrderNotificationCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const bomBreadcrumbsServiceStub = MockService(BomBreadcrumbsService, {
        projectBreadCrumbs$: EMPTY,
        myQuotesAndOrdersBreadCrumbs$: EMPTY,
        orderListBreadCrumbs$: EMPTY
      });

      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule, RouterTestingModule],
        declarations: [WrapperComponent, OrderNotificationCellTemplateComponent],
        providers: [{ provide: BomBreadcrumbsService, useFactory: () => bomBreadcrumbsServiceStub }],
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

    expect(orderNotificationImg.src).toContain('assets/images/order-notification.svg');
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

  it('should navigate to orders page with orderIds when click no of orders on the bomline', fakeAsync(() => {
    const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
    bomBreadcrumbsService.projectBreadCrumbs$ = of([{ id: 'test-id', name: 'selected-bom', path: '/bom' }]);
    const router = TestBed.inject(Router);
    const navigateSpyOn = spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const noOfOrder = cellTemplate.querySelector('a') as HTMLAnchorElement;
    noOfOrder.click();

    expect(navigateSpyOn.calls.all()[0].args[1]).toEqual({
      queryParams: { orderIds: ['1', '2'] },
      state: {
        breadCrumbs: [{ id: 'test-id', name: 'selected-bom', path: '/bom' }],
      },
    });

    flush();
  }));
});
