import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridModule, DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { BomBreadcrumbsService } from '../../../services/bom-breadcrumbs.service';
import { RouterTestingModule } from '@angular/router/testing';
import { QuoteAndOrderNotificationCellTemplateComponent } from './quote-and-order-notification-cell-template.component';
import { PhaseTypeEnum } from '@hcworkspace/sxui/orders/model';
import { TranslocoTestingModule } from '@ngneat/transloco';

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="orders" caption="Order #" cellTemplate="quoteAndOrderNotificationCellTemplate"></dxi-column>
    <mep-quote-and-order-notification-cell-template
      [extensionMethods]="extensionMethods"
      [isGroupingApplied]="isGroupingApplied"
    ></mep-quote-and-order-notification-cell-template>
  </dx-data-grid>`,
})
class WrapperComponent {
  dataSource = [
    {
      orders: [
        { orderId: '1', phaseType: PhaseTypeEnum.Order },
        { orderId: '2', phaseType: PhaseTypeEnum.Order },
        { orderId: '3', phaseType: PhaseTypeEnum.Quote }
      ],
    },
  ];

  extensionMethods: MEPExtensionMethods;
  isGroupingApplied: boolean = false;
}

describe('QuoteAndOrderNotificationCellTemplateComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const bomBreadcrumbsServiceStub = MockService(BomBreadcrumbsService, {
        projectBreadCrumbs$: EMPTY,
        myQuotesAndOrdersBreadCrumbs$: EMPTY,
        orderListBreadCrumbs$: EMPTY
      });

      TestBed.configureTestingModule({
        imports: [DxDataGridModule, DxTemplateModule, RouterTestingModule, 
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
          DxTooltipModule
        ],
        declarations: [WrapperComponent, QuoteAndOrderNotificationCellTemplateComponent],
        providers: [
          { provide: BomBreadcrumbsService, useFactory: () => bomBreadcrumbsServiceStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
        ],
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

  it('should show order icon', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const orderNotificationImg = cellTemplate.querySelector('img[data-test-field="orderIcon"]') as HTMLImageElement;

    expect(orderNotificationImg.src).toContain('assets/images/order-notification.svg');
    expect(orderNotificationImg.className).toEqual('icon-notification');
  }));

  it('should show quote icon', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const quoteNotificationImg = cellTemplate.querySelector('img[data-test-field="quoteIcon"]') as HTMLImageElement;

    expect(quoteNotificationImg.src).toContain('assets/images/quote-notification.svg');
    expect(quoteNotificationImg.className).toEqual('icon-notification');
  }));

  it('should show number of orders assoicated with individual bom line', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const noOfOrder = cellTemplate.querySelector('a[data-test-field="ordersCount"]') as HTMLAnchorElement;

    expect(noOfOrder.innerText.trim()).toEqual('2');
    expect(noOfOrder.className).toEqual('number-notification');
  }));

  it('should show number of quotes assoicated with individual bom line', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const noOfQuote = cellTemplate.querySelector('a[data-test-field="quotesCount"]') as HTMLAnchorElement;

    expect(noOfQuote.innerText.trim()).toEqual('1');
    expect(noOfQuote.className).toEqual('number-notification');
  }));

  it('should navigate to orders page with ids when click no of orders on the bomline', fakeAsync(() => {
    const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
    bomBreadcrumbsService.projectBreadCrumbs$ = of([{ id: 'test-id', name: 'selected-bom', path: '/bom' }]);
    const router = TestBed.inject(Router);
    const navigateSpyOn = spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const noOfOrder = cellTemplate.querySelector('a[data-test-field="ordersCount"]') as HTMLAnchorElement;
    noOfOrder.click();

    expect(navigateSpyOn.calls.all()[0].args[1]).toEqual({
      queryParams: { ids: ['1', '2'] },
      state: {
        breadCrumbs: [{ id: 'test-id', name: 'selected-bom', path: '/bom' }],
      },
    });

    flush();
  }));

  it('should navigate to quotes page with ids when click no of quotes on the bomline', fakeAsync(() => {
    const bomBreadcrumbsService = TestBed.inject(BomBreadcrumbsService);
    bomBreadcrumbsService.projectBreadCrumbs$ = of([{ id: 'test-id', name: 'selected-bom', path: '/bom' }]);
    const router = TestBed.inject(Router);
    const navigateSpyOn = spyOn(router, 'navigate');

    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const noOfQuote = cellTemplate.querySelector('a[data-test-field="quotesCount"]') as HTMLAnchorElement;
    noOfQuote.click();

    expect(navigateSpyOn.calls.all()[0].args[1]).toEqual({
      queryParams: { ids: ['3'] },
      state: {
        breadCrumbs: [{ id: 'test-id', name: 'selected-bom', path: '/bom' }],
      },
    });

    flush();
  }));
});
