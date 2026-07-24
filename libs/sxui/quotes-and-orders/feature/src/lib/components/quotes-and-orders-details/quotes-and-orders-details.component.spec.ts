import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { QuotesAndOrdersDetailsComponent } from './quotes-and-orders-details.component';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import {
  MEPDialogOptions,
  MepDialogService,
  defaultDialogOptions,
} from '@hcworkspace/shared/user-interface/mep-dialog';
import { EMPTY, Subject, of } from 'rxjs';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('QuotesAndOrdersDetailComponent', () => {
  let component: QuotesAndOrdersDetailsComponent;
  let fixture: ComponentFixture<QuotesAndOrdersDetailsComponent>;
  const quotesAndOrdersSummaryMockData = [
    {
      requestId: 'SX 761',
      requestType: 'Order',
      distributorBranch: 'Distributor Branch 1',
      contractor: 'Trade Service Distributor-1',
      needByDate: '2020-04-30T02:15:12.356Z',
      shipTo: '15092 Avenue',
      lineCount: '20',
      totalCost: '$3463.75',
      submittedOn: '2020-05-30T02:15:12.356Z',
      statusDate: '2013-04-30T02:15:12.356Z',
      submittedBy: 'Melisa Glundberg',
      status: 'Approved',
      contractorEmail: 'innomindsdistr@tradeservice.com',
      priceColumnCode: 'Price',
      contractorDetails: {
        contractorName: 'Trade Service Distributor-1',
        createdBy: 'Contractor PD',
        paymentTerms: '',
        billToAddress: 'Main Str 3412, San Diego, CA 92103, USA',
        notes: 'Test Note',
      },
    },
    {
      requestId: 'SX 762',
      requestType: 'Quote',
      distributorBranch: 'Distributor Branch 2',
      contractor: 'Trade Service Distributor-2',
      needByDate: '2021-04-30T02:15:12.356Z',
      shipTo: '15093 Avenue',
      lineCount: '21',
      totalCost: '$3470.75',
      submittedOn: '2021-05-30T02:15:12.356Z',
      statusDate: '2013-04-30T02:15:12.356Z',
      submittedBy: 'Glundberg',
      status: 'Canceled',
      contractorEmail: 'innomindsdistr@tradeservice.com',
      priceColumnCode: 'Price',
      contractorDetails: {
        contractorName: 'Trade Service Distributor-2',
        createdBy: 'Contractor PD',
        paymentTerms: '',
        billToAddress: 'Main Str 3412, San Diego, CA 92103, USA',
        notes: 'Test Note',
      },
    },
  ];

  const orderDetailsTableMockData = [
    {
      manufacturer: 'Ideal industries -1',
      catalogNumber: '30-651',
      upc: '30212121651',
      description: 'Yel Wing Nut-1',
      requestQty: '10',
      requestUom: 'M',
      requestPrice: 100.79,
      responseQty: 10,
      responseUom: 'M',
      responsePrice: 100.79,
      availableDate: '',
      distributorUpc: '',
    },
  ];
  const basePath = '/assets/images/';

  const translocoServiceStub: TranslocoService = <any>{
    translate(value: any) {
      return value;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['ro-ro'],
      defaultLang: 'ro-ro',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  const dialogServiceStub = MockService(MepDialogService, {
    customDialog: () => ({ afterClosed$: EMPTY }),
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [QuotesAndOrdersDetailsComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('NavigateToQuotesAndOrdersGrid', () => {
    it(`should Navigate to Quotes and Orders Grid view`, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      component.NavigateToQuotesAndOrdersGrid();
      expect(router.navigate).toHaveBeenCalledWith(['/quotesAndOrders']);
    });
  });

  describe('getDetailsViewTitle', () => {
    it('should get Order Details title', () => {
      const transloco = TestBed.inject(TranslocoService);
      let detailsTitle = transloco.translate('quotesAndOrders.quotesAndOrdersListGrid.orderDetails');
      fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      component.orderOrQuoteDetails = quotesAndOrdersSummaryMockData[0];
      spyOn(component, 'getDetailsViewTitle').and.callThrough();
      const result = component.getDetailsViewTitle();
      expect(result).toEqual(detailsTitle);
    });
    it('should get Quote Details title', () => {
      const transloco = TestBed.inject(TranslocoService);
      fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      component = fixture.componentInstance;
      let detailsTitle = transloco.translate('quotesAndOrders.quotesAndOrdersListGrid.quoteDetails');
      fixture.detectChanges();
      component.orderOrQuoteDetails = quotesAndOrdersSummaryMockData[1];
      spyOn(component, 'getDetailsViewTitle').and.callThrough();
      const result = component.getDetailsViewTitle();
      expect(result).toEqual(detailsTitle);
    });
  });

  describe('onDetailsDrawerIconClick', () => {
    it('should expand order or quote details panel', () => {
      const transloco = TestBed.inject(TranslocoService);
      fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'onDetailsDrawerIconClick').and.callThrough();
      component.onDetailsDrawerIconClick();
    });
  });

  describe('getDetailsDrawerImg', () => {
    const cases = [
      { value: true, expectedUrl: basePath + 'drawer-close.svg' },
      { value: false, expectedUrl: basePath + 'drawer-open.svg' },
    ];
    cases.forEach((testData) => {
      it(`should get the correct image url for flag ${testData}`, () => {
        const fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
        const component = fixture.componentInstance;
        component.isDrawerOpen = testData.value;
        spyOn(component, 'getDetailsDrawerImg').and.callThrough();
        const result = component.getDetailsDrawerImg();
        expect(result).toEqual(testData.expectedUrl);
      });
    });
  });

  describe('getContractorNotesLength', () => {
    it('should get contractor notes length', () => {
      fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      component = fixture.componentInstance;
      component.orderOrQuoteDetails = quotesAndOrdersSummaryMockData[0];
      let expectedText = `${quotesAndOrdersSummaryMockData[0]?.contractorDetails.notes.length}/500`;
      fixture.detectChanges();
      spyOn(component, 'getContractorNotesLength').and.callThrough();
      const result = component.getContractorNotesLength();
      expect(result).toEqual(expectedText);
    });
  });

  describe('getTranslatedValue', () => {
    it(`should return correct translated data `, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      spyOn(component, 'getTranslatedValue').and.callThrough();
      const result = component.getTranslatedValue('all');
      expect(result).toEqual('all');
    });
  });

  describe('onButtonClick', () => {
    let dialogConfirmation: Subject<boolean>;
    let dialogService: MepDialogService;
    const typesMockData = ['approve', 'respond', 'decline', 'respondWithChanges'];

    beforeEach(() => {
      dialogConfirmation = new Subject<boolean>();
      dialogService = TestBed.inject(MepDialogService);
      spyOn(dialogService, 'customDialog').and.returnValue({
        afterClosed$: of(true),
      });
    });

    typesMockData.forEach((testData) => {
      it(`should show toast message for ${testData}`, () => {
        const message = 'File downloaded successfully';
        const toastService = TestBed.inject(MepToastService);
        toastService.success = jasmine.createSpy('success');
        const fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        spyOn(component, 'getTranslatedValue').and.returnValue(message);
        spyOn(component, 'onButtonClick').and.callThrough();
        component.onButtonClick(testData);
        expect(toastService.success).toHaveBeenCalledWith(message, 'quotesAndOrdersDetailsActionsToastSuccess');
      });
    });

    it('should display a confirmation dialog for confirm all prices', () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.onConfirmAllPricesButtonClick();
      expect(dialogService.customDialog).toHaveBeenCalledWith({
        title: `${component.translationBaseSelector}.confirmation`,
        message: `${component.translationBaseSelector}.confirmAllPricesPopupMessage`,
        primaryButtonText: `${component.translationBaseSelector}.yesConfirm`,
        secondaryButtonText: `${component.translationBaseSelector}.cancel`,
        isCloseDisabled: defaultDialogOptions.isCloseDisabled,
        dialogHeight: defaultDialogOptions.dialogHeight,
        dialogMinHeight: defaultDialogOptions.dialogMinHeight,
        dialogWidth: defaultDialogOptions.dialogWidth,
      } as MEPDialogOptions);
    });
  });

  describe('getOrderTotal', () => {
    it(`should return correct order total `, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      const component = fixture.componentInstance;
      component.subTotal = 100;
      component.shipping = 2;
      component.handling = 1;
      component.tax = 3;
      fixture.detectChanges();
      spyOn(component, 'getOrderTotal').and.callThrough();
      const result = component.getOrderTotal();
      expect(result).toEqual(106);
    });
  });

  describe('onCellPrepared', () => {
    it(`should get the subtotal of column response price `, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      const component = fixture.componentInstance;
      const event = {
        component: {
          getTotalSummaryValue: () => {
            return 106;
          },
        },
      };
      fixture.detectChanges();
      spyOn(component, 'onCellPrepared').and.callThrough();
      component.onCellPrepared(event);
      expect(component.subTotal).toEqual(106);
    });
  });

  describe('assignDatasource', () => {
    it(`should call the method assignDatasource`, () => {
      const fixture = TestBed.createComponent(QuotesAndOrdersDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const assignDatasourceSpy = spyOn(component, 'assignDatasource').and.callThrough();
      component.assignDatasource(orderDetailsTableMockData);
      expect(assignDatasourceSpy).toHaveBeenCalled();
    });
  });
});
