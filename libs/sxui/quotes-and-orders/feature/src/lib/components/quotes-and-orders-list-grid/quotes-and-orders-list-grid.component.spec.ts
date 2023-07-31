import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuotesAndOrdersListGridComponent } from './quotes-and-orders-list-grid.component';
import { Router } from '@angular/router';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('QuotesAndOrdersListGridComponent', () => {
  let component: QuotesAndOrdersListGridComponent;
  let fixture: ComponentFixture<QuotesAndOrdersListGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ QuotesAndOrdersListGridComponent ],
      imports: [TranslocoTestingModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuotesAndOrdersListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it(`should redirect to quotes and orders details page: `, () => {
    const event = {
      data:{
      contractor:"Trade Service Distributor-1",
      distributorBranch: "Distributor Branch 1",
      lineCount: "20",
      needByDate: "2020-04-30T02:15:12.356Z",
      requestId:  "SX 761",
      requestType : "Order",
      shipTo : "15092 Avenue",
      status : "Approved",
      submittedBy : "Melisa Glundberg",
      submittedOn : "2020-05-30T02:15:12.356Z",
      totalCost  : "$3463.75",
    }
  }
    const transloco = TestBed.inject(TranslocoService);
    const fixture = TestBed.createComponent(QuotesAndOrdersListGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    component.onRowDoubleClick(event);

    const breadCrumbs = [
      {
        id:'quotesAndOrdersLink',
        name: transloco.translate(`quotesAndOrders.quotesAndOrdersListGrid.quotes&Orders`),
        path: '/quotesAndOrders',
      },
      {
        id: 'orderOrQuoteId',
        name: `${event.data.requestType} ${event.data.requestId}`,
        path: '',
      },
    ]
    expect(router.navigate).toHaveBeenCalledWith(['/quotesAndOrders/details'], {
      state: {
        breadCrumbs: breadCrumbs,
        data:event.data
      },
    });
  });
});
