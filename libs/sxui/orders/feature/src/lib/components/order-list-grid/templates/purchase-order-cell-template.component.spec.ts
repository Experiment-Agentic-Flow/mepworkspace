import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { StateService } from '../../../application-services/state.service';
import { Router } from '@angular/router';
import { PurchaseOrderCellTemplateComponent } from './purchase-order-cell-template.component';
import { RouterTestingModule } from '@angular/router/testing';
import { DxTemplateModule } from 'devextreme-angular/core';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';
import { TestBed, fakeAsync, tick, flush } from '@angular/core/testing';
import { waitForAsync } from '@angular/core/testing';
import { Component, provideZoneChangeDetection } from '@angular/core';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_TRANSPILER } from '@jsverse/transloco';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  template: `<dx-data-grid id="gridContainer" [dataSource]="dataSource">
    <dxi-column dataField="purchaseOrderNo" caption="PO" cellTemplate="purchaseOrderTemplate"></dxi-column>
    <mep-purchase-order-cell-template></mep-purchase-order-cell-template>
  </dx-data-grid>`,
  standalone: false
})
class WrapperComponent {
  dataSource = [
    {
      id: '1',
      number: 'test',
    },
  ];
}

describe('PurchaseOrderCellTemplateComponent', () => {
  const stateServiceStub = MockService(StateService, {
    selectedProject$: EMPTY,
    selectProject: () => {},
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [DxDataGridModule, DxTemplateModule, RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [PurchaseOrderCellTemplateComponent, WrapperComponent],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should display purchase order number value from cell', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;

    expect(projectElement.innerText.trim()).toEqual('test');
    expect(cellTemplate.attributes.getNamedItem('data-test-row').value).toEqual('0');
    expect(cellTemplate.attributes.getNamedItem('data-test-field').value).toBe('purchaseOrderNo');
  }));

  it('should display purchasOrderNo value from anchor tag', fakeAsync(() => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();

    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const projectElement = cellTemplate.querySelector('a') as HTMLAnchorElement;
    expect(projectElement.innerText.trim()).toEqual('test');
  }));

  it('should navigate to orders page with orderId when clicking on PO with Quotes & Orders when currentRoute is quoteandorderlist', fakeAsync(() => {
    const router = TestBed.inject(Router);

    const stateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of(<ProjectResponse>{ id: '1', name: 'test' });

    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translateObject').and.callFake((key) => {
      if (key === 'orders.projects') {
        return 'projects';
      } else if (key === 'orders.quotesAndOrders') {
        return 'Quotes & Orders';
      }
      return '' as any;
    });

    const navigateSpyOn = spyOn(router, 'navigate');

    spyOnProperty(router, 'url', 'get').and.returnValue('/orders/quoteandorderlist');

    const fixture = TestBed.createComponent(WrapperComponent);

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const purchaseOrderNo = cellTemplate.querySelector('a') as HTMLAnchorElement;
    purchaseOrderNo.click();

    expect(navigateSpyOn.calls.all()[0].args[1]).toEqual({
      queryParams: { ids: ['1'] },
      state: {
        breadCrumbs: [
          { name: 'projects', path: '/projects' },
          { name: 'test', path: '/projects/1' },
          { name: 'Quotes & Orders', path: '/orders/quoteandorderlist' },
        ],
      },
    });

    flush();
  }));

  it('should navigate to orders page with orderId when clicking on PO with My Quotes & Orders when currentRoute is myquotesandorders', fakeAsync(() => {
    const router = TestBed.inject(Router);

    const stateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of(<ProjectResponse>{ id: '1', name: 'test' });

    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translateObject').and.callFake((key) => {
      if (key === 'orders.myQuotesAndOrders') {
        return 'My Quotes & Orders';
      }
      return '' as any;
    });

    const navigateSpyOn = spyOn(router, 'navigate');
    spyOnProperty(router, 'url', 'get').and.returnValue('/orders/myquotesandorders');

    const fixture = TestBed.createComponent(WrapperComponent);

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const purchaseOrderNo = cellTemplate.querySelector('a') as HTMLAnchorElement;
    purchaseOrderNo.click();

    expect(navigateSpyOn.calls.all()[0].args[1]).toEqual({
      queryParams: { ids: ['1'] },
      state: {
        breadCrumbs: [{ name: 'My Quotes & Orders', path: '/orders/myquotesandorders' }],
      },
    });

    flush();
  }));

  it('should navigate to orders page with orderId when clicking on PO when currentRoute is projectDetail', fakeAsync(() => {
    const router = TestBed.inject(Router);

    const stateService = TestBed.inject(StateService);
    stateService.selectedProject$ = of(<ProjectResponse>{ id: '1', name: 'test' });

    const translocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translateObject').and.callFake((key) => {
      if (key === 'orders.projects') {
        return 'projects';
      }
      return '' as any;
    });

    const navigateSpyOn = spyOn(router, 'navigate');
    spyOnProperty(router, 'url', 'get').and.returnValue('/projects');

    const fixture = TestBed.createComponent(WrapperComponent);

    fixture.detectChanges();
    tick(100);

    const cellTemplate = fixture.debugElement.nativeElement.querySelector('.dx-template-wrapper') as HTMLDivElement;
    const purchaseOrderNo = cellTemplate.querySelector('a') as HTMLAnchorElement;
    purchaseOrderNo.click();

    expect(navigateSpyOn.calls.all()[0].args[1]).toEqual({
      queryParams: { ids: ['1'] },
      state: {
        breadCrumbs: [
          { name: 'projects', path: '/projects' },
          { name: 'test', path: '/projects/1' }
        ],
      },
    });

    flush();
  }));
});
