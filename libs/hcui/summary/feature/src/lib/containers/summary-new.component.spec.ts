import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType, MepEstimateFooterComponent } from '@hcworkspace/hcui/shared/ui';
import { EstimateLineItemSummaryService, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { SessionToken } from '@hcworkspace/shared/mep-authenticate/data-access';
import { BusyDirective, ToastService } from '@hcworkspace/utils-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { SendQuoteComponent } from '../components/send-quote/send-quote.component';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryHeaderComponent } from '../components/summary-header/summary-header.component';
import { SummaryToolbarComponent } from '../components/summary-toolbar/summary-toolbar.component';
import { PriceUpdateService } from '../services/price-update.service';
import { SummaryNewComponent } from './summary-new.component';

describe('SummaryNewComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService, {
        sessionToken$: of(<SessionToken>{ name: 'test', email: 'test@test.test' }),
        contentViewType$: EMPTY,
        selectedEstimate$: EMPTY,
        selectedEstimateId$: EMPTY,
        selectedCustomer$: EMPTY,
        isSupplierPricingEnabled$: EMPTY,
        isPublishItemsForDistributorPricingFailure$: EMPTY,
        isPublishItemsForDistributorPricingSuccess$: EMPTY,
        publishItemsForDistributorPricing: () => {},
      });

      const summaryFacadeStub = {
        loadSummaryNotifications() {},
        loadEstimateLineItemsForPriceUpdate() {},
        updatedPriceEstimateLineItems() {},
      };

      const priceUpdateServiceStub = {
        checkForPriceUpdate() {},
      };
      const toastServiceStub = {
        success() {},
        error() {},
      };
      const translocoServiceStub = {
        translate() {},
        config: {
          availableLangs: ['en-GB', 'en-US'],
          defaultLang: 'en-US',
          reRenderOnLangChange: false,
        },
        langChanges$: of(),
      };
      const router: Router = <any>{
        navigate() {},
      };
      TestBed.configureTestingModule({
        declarations: [
          SummaryNewComponent,
          MockComponent(SummaryGridComponent),
          MockComponent(SummaryToolbarComponent),
          MockComponent(SummaryHeaderComponent),
          MockComponent(MepEstimateFooterComponent),
          MockComponent(SendQuoteComponent),
          MockDirective(BusyDirective),
        ],
        imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: EstimateLineItemSummaryService, useFactory: () => MockService(EstimateLineItemSummaryService) },
          { provide: PriceUpdateService, useFactory: () => priceUpdateServiceStub },
          { provide: ToastService, useFactory: () => toastServiceStub },
          { provide: TranslocoService, useFactory: () => translocoServiceStub },
          { provide: Router, useFactory: () => router },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the summary grid component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();

    const summaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent));
    expect(summaryGrid).toBeTruthy();
  });

  it('should display the summary toolbar component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();

    const toolbar = fixture.debugElement.query(By.directive(SummaryToolbarComponent));
    expect(toolbar).toBeTruthy();
  });

  it('should display the summary header component', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    fixture.detectChanges();

    const header = fixture.debugElement.query(By.directive(SummaryHeaderComponent));
    expect(header).toBeTruthy();
  });

  it('should emit deactivate flag when call onCanDeactivateChanged()', () => {
    const fixture = TestBed.createComponent(SummaryNewComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const canDeactivateChangedSpy = spyOn(component.canDeactivateChanged, 'emit');

    component.onCanDeactivateChanged(true);

    expect(canDeactivateChangedSpy).toHaveBeenCalledWith(true);
  });

  describe('notifications', () => {
    it('should load summary notifications on load', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      expect(loadNotificationsSpy).toHaveBeenCalled();
    });

    it('should reload notifications when the net price value changes from or to 0', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('netPrice');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(2);
    });

    it('should reload notifications when the labor value changes from or to 0', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('labor');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(2);
    });

    it('should reload notifications when the discount multiplier value changes from or to 0', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('discountMultiplier');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(2);
    });

    it('should NOT reload notifications for properties that have no impact on notifications', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('priceTotal');

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(1); // has been called once during load.
    });
  });

  describe('Download BOM', () => {
    it('should trigger downloadBom when onExportBomEvent() is fired', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const mepGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      spyOn(mepGrid, 'downloadBom');

      const component = fixture.componentInstance;

      component.onDownloadBom();
      expect(mepGrid.downloadBom).toHaveBeenCalled();
    });

    it('should show Download BOM when onRecordsCountChanged() is fired', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.onRecordsCountChanged(<any>{});
      expect(component.header.disableDownloadBomButton).toBeFalsy();
    });

    it('should hide Download BOM when onRecordsCountChanged() is fired', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.onRecordsCountChanged(null);
      expect(component.header.disableDownloadBomButton).toBeTruthy();
    });
  });

  describe('Request Quote', () => {
    it('should display the quote panel when the send quote button in the header has been clicked', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const headerComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);
      headerComponent.sendQuoteTriggered.emit();
      fixture.detectChanges();

      const quoteComponent = fixture.debugElement
        .query(By.directive(SendQuoteComponent))
        ?.injector.get(SendQuoteComponent);

      expect(quoteComponent).toBeTruthy();
      expect(quoteComponent.showSendQuotePanel).toBeTruthy();
    });

    it('should close the quote panel when the user cancels the quote', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.componentInstance.isQuotePanelVisible = true;
      fixture.detectChanges();

      let quoteComponent = fixture.debugElement
        .query(By.directive(SendQuoteComponent))
        ?.injector.get(SendQuoteComponent);

      quoteComponent.closeSendQuotePanel.emit('close');
      fixture.detectChanges();

      quoteComponent = fixture.debugElement.query(By.directive(SendQuoteComponent))?.injector.get(SendQuoteComponent);

      expect(quoteComponent).toBeUndefined();
    });

    it('should close the quote panel when the user has submitted the quote', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.componentInstance.isQuotePanelVisible = true;
      fixture.detectChanges();

      let quoteComponent = fixture.debugElement
        .query(By.directive(SendQuoteComponent))
        ?.injector.get(SendQuoteComponent);

      quoteComponent.sendQuotePanel.emit({ vendors: [] });
      fixture.detectChanges();

      quoteComponent = fixture.debugElement.query(By.directive(SendQuoteComponent))?.injector.get(SendQuoteComponent);

      expect(quoteComponent).toBeUndefined();
    });

    it('should initialize the quote panel with default quote model values that also includes the current user information when made visible', () => {
      const stateService = TestBed.inject(StateService);
      stateService.sessionToken$ = <any>of({ name: 'user-name', email: 'user@email.com' });

      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();

      const headerComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);
      headerComponent.sendQuoteTriggered.emit();
      fixture.detectChanges();

      let quoteComponent = fixture.debugElement
        .query(By.directive(SendQuoteComponent))
        .injector.get(SendQuoteComponent);

      expect(quoteComponent.sendQuoteModel).toEqual(<any>{
        subject: '',
        fromName: 'user-name',
        fromAddress: 'user@email.com',
        vendors: [{ vendorName: '', vendorEmail: '' }],
        htmlContent: null,
        attachments: [],
      });
    });

    it('should NOT re-initialize the quote panel when the panel is already visible', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.componentInstance.isQuotePanelVisible = true;
      fixture.componentInstance.newQuoteModel = <any>{ quoteName: 'quote-name' };
      fixture.detectChanges();

      const headerComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);

      headerComponent.sendQuoteTriggered.emit();
      fixture.detectChanges();

      expect(fixture.componentInstance.newQuoteModel).toEqual(<any>{ quoteName: 'quote-name' });
    });

    it('should update the quote panel as the number of selected items are changed', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.componentInstance.isQuotePanelVisible = true;
      fixture.detectChanges();

      const gridComponent = fixture.debugElement
        .query(By.directive(SummaryGridComponent))
        .injector.get(SummaryGridComponent);

      gridComponent.selectedItems.emit(['selected-item-id-1']);

      let quoteComponent = fixture.debugElement
        .query(By.directive(SendQuoteComponent))
        .injector.get(SendQuoteComponent);

      fixture.detectChanges();

      gridComponent.selectedItems.emit(['selected-item-id-1', 'selected-item-id-2']);
      fixture.detectChanges();

      expect(quoteComponent.numSelected).toEqual(2);
    });

    describe('QuotePanel Send Quote Clicked', () => {
      it('should request to create a quote that includes all the information as inputted from the quote panel', () => {
        const lineItemService = TestBed.inject(EstimateLineItemSummaryService);
        lineItemService.createAndSendQuote = jasmine.createSpy('createAndSendQuote').and.returnValue(of(<any>{}));

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(<any>{});
        stateService.selectedCustomer$ = of(<any>{});

        const fixture = TestBed.createComponent(SummaryNewComponent);
        fixture.componentInstance.isQuotePanelVisible = true;
        fixture.componentInstance.newQuoteModel = <any>{};
        fixture.detectChanges();

        const quoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        quoteComponent.sendQuotePanel.emit({
          attachments: ['attachment-1', 'attachment-2'],
          fromName: 'user-name',
          fromAddress: 'user@email.com',
          htmlContent: 'quote-html-content',
          subject: 'quote-name',
          vendors: [
            { vendorName: 'supplier-name-1', vendorEmail: 'supplier1@email.com' },
            { vendorName: 'supplier-name-2', vendorEmail: 'supplier2@email.com' },
          ],
        });
        fixture.detectChanges();

        expect(lineItemService.createAndSendQuote).toHaveBeenCalledWith(
          jasmine.objectContaining(<any>{
            attachments: ['attachment-1', 'attachment-2'],
            fromName: 'user-name',
            fromAddress: 'user@email.com',
            htmlContent: 'quote-html-content',
            quoteName: 'quote-name',
            suppliers: [
              { supplierName: 'supplier-name-1', supplierEmail: 'supplier1@email.com' },
              { supplierName: 'supplier-name-2', supplierEmail: 'supplier2@email.com' },
            ],
          })
        );
      });

      it('should request to create a quote that includes the current estimate information', () => {
        const lineItemService = TestBed.inject(EstimateLineItemSummaryService);
        lineItemService.createAndSendQuote = jasmine.createSpy('createAndSendQuote').and.returnValue(of(<any>{}));

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(<any>{
          dueDate: '2020-01-01',
          id: 'estimate-unique-id',
          estimateid: 'estimate-number',
          name: 'estimate-name',
        });
        stateService.selectedCustomer$ = of(<any>{});

        const fixture = TestBed.createComponent(SummaryNewComponent);
        fixture.componentInstance.isQuotePanelVisible = true;
        fixture.componentInstance.newQuoteModel = <any>{};
        fixture.componentInstance.selectedItems = [];
        fixture.detectChanges();

        const quoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        quoteComponent.sendQuotePanel.emit({ vendors: [] });
        fixture.detectChanges();

        expect(lineItemService.createAndSendQuote).toHaveBeenCalledWith(
          jasmine.objectContaining(<any>{
            dueDate: '2020-01-01',
            estimateId: 'estimate-unique-id',
            estimateName: 'estimate-name',
            estimateNumber: 'estimate-number',
          })
        );
      });

      it('should request to create a quote that includes the current customer information', () => {
        const lineItemService = TestBed.inject(EstimateLineItemSummaryService);
        lineItemService.createAndSendQuote = jasmine.createSpy('createAndSendQuote').and.returnValue(of(<any>{}));

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(<any>{});
        stateService.selectedCustomer$ = of(<any>{ accountName: 'company-name' });

        const fixture = TestBed.createComponent(SummaryNewComponent);
        fixture.componentInstance.isQuotePanelVisible = true;
        fixture.componentInstance.newQuoteModel = <any>{};
        fixture.componentInstance.selectedItems = [];
        fixture.detectChanges();

        const quoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        quoteComponent.sendQuotePanel.emit({ vendors: [] });
        fixture.detectChanges();

        expect(lineItemService.createAndSendQuote).toHaveBeenCalledWith(
          jasmine.objectContaining(<any>{
            customerName: 'company-name',
          })
        );
      });

      it('should request to create a quote that includes the current rolled up selected item ids as a flat list of item ids', () => {
        const lineItemService = TestBed.inject(EstimateLineItemSummaryService);
        lineItemService.createAndSendQuote = jasmine.createSpy('createAndSendQuote').and.returnValue(of(<any>{}));

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(<any>{});
        stateService.selectedCustomer$ = of(<any>{});

        const fixture = TestBed.createComponent(SummaryNewComponent);
        fixture.componentInstance.isQuotePanelVisible = true;
        fixture.componentInstance.newQuoteModel = <any>{};
        fixture.componentInstance.selectedItems = [
          { id: ['selected-id-1', 'selected-id-2'] },
          { id: ['selected-id-3', 'selected-id-4'] },
        ];
        fixture.detectChanges();

        const quoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        quoteComponent.sendQuotePanel.emit({ vendors: [] });
        fixture.detectChanges();

        expect(lineItemService.createAndSendQuote).toHaveBeenCalledWith(
          jasmine.objectContaining(<any>{
            estimateLineItemIds: ['selected-id-1', 'selected-id-2', 'selected-id-3', 'selected-id-4'],
          })
        );
      });

      it('should reload the summary grid after the quote has been sent so that the quote information is displayed', () => {
        const lineItemService = TestBed.inject(EstimateLineItemSummaryService);
        lineItemService.createAndSendQuote = jasmine.createSpy('createAndSendQuote').and.returnValue(of(<any>{}));

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(<any>{});
        stateService.selectedCustomer$ = of(<any>{});

        const fixture = TestBed.createComponent(SummaryNewComponent);
        const component = fixture.componentInstance;

        component.summaryGrid.reloadGridData = jasmine.createSpy('refresh');
        fixture.componentInstance.isQuotePanelVisible = true;
        fixture.componentInstance.newQuoteModel = <any>{};
        fixture.componentInstance.selectedItems = [{ id: ['selected-id-1', 'selected-id-2'] }];
        fixture.detectChanges();

        const quoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        quoteComponent.sendQuotePanel.emit({ vendors: [] });
        fixture.detectChanges();

        expect(component.summaryGrid.reloadGridData).toHaveBeenCalled();
      });

      it('should show success toast message on successfull quote sent', () => {
        const lineItemService = TestBed.inject(EstimateLineItemSummaryService);
        lineItemService.createAndSendQuote = jasmine.createSpy('createAndSendQuote').and.returnValue(of(<any>{}));

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(<any>{});
        stateService.selectedCustomer$ = of(<any>{});

        const toastService = TestBed.inject(ToastService);
        spyOn(toastService, 'success');

        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue('success message');

        const fixture = TestBed.createComponent(SummaryNewComponent);
        const component = fixture.componentInstance;

        component.summaryGrid.reloadGridData = jasmine.createSpy('refresh');
        fixture.componentInstance.isQuotePanelVisible = true;
        fixture.componentInstance.newQuoteModel = <any>{};
        fixture.componentInstance.selectedItems = [{ id: ['selected-id-1', 'selected-id-2'] }];
        fixture.detectChanges();

        const quoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        quoteComponent.sendQuotePanel.emit({ vendors: [] });
        fixture.detectChanges();

        expect(component.summaryGrid.reloadGridData).toHaveBeenCalled();
        expect(toastService.success).toHaveBeenCalled();
      });

      it('should show error toast message on successfull quote sent', () => {
        const lineItemService = TestBed.inject(EstimateLineItemSummaryService);
        lineItemService.createAndSendQuote = jasmine.createSpy('createAndSendQuote').and.throwError('sample eerror');

        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(<any>{});
        stateService.selectedCustomer$ = of(<any>{});

        const toastService = TestBed.inject(ToastService);
        spyOn(toastService, 'error');

        const translocoService = TestBed.inject(TranslocoService);
        spyOn(translocoService, 'translate').and.returnValue('success message');

        const fixture = TestBed.createComponent(SummaryNewComponent);
        const component = fixture.componentInstance;

        component.summaryGrid.reloadGridData = jasmine.createSpy('refresh');
        fixture.componentInstance.isQuotePanelVisible = true;
        fixture.componentInstance.newQuoteModel = <any>{};
        fixture.componentInstance.selectedItems = [{ id: ['selected-id-1', 'selected-id-2'] }];
        fixture.detectChanges();

        const quoteComponent = fixture.debugElement
          .query(By.directive(SendQuoteComponent))
          .injector.get(SendQuoteComponent);

        quoteComponent.sendQuotePanel.emit({ vendors: [] });
        fixture.detectChanges();

        expect(component.summaryGrid.reloadGridData).not.toHaveBeenCalled();
        expect(toastService.error).toHaveBeenCalled();
      });
    });

    describe('price update notifications', () => {
      it('should check price update for UK Luckins Estimate Line Items', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentViewType$ = of(ContentViewType.UK);
        stateService.selectedEstimateId$ = of('EstimateId-1');
        const priceUpdateService = TestBed.inject(PriceUpdateService);
        spyOn(priceUpdateService, 'checkForPriceUpdate');

        const fixture = TestBed.createComponent(SummaryNewComponent);
        fixture.detectChanges();

        expect(priceUpdateService.checkForPriceUpdate).toHaveBeenCalledWith('EstimateId-1', [Catalog.Luckins]);
      });

      it('should load luckins igh catalog estimate line items for price update', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentViewType$ = of(ContentViewType.Swiss);
        stateService.selectedEstimateId$ = of('EstimateId-1');
        const priceUpdateService = TestBed.inject(PriceUpdateService);
        spyOn(priceUpdateService, 'checkForPriceUpdate');

        const fixture = TestBed.createComponent(SummaryNewComponent);
        fixture.detectChanges();

        expect(priceUpdateService.checkForPriceUpdate).toHaveBeenCalledWith('EstimateId-1', [Catalog.LuckinsIGH]);
      });
    });
  });

  describe('get Price', () => {
    it('should show only if supplier pricing feature is enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isSupplierPricingEnabled$ = of(true);
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      expect(component.header.showGetPriceButton).toBeTruthy();
    });

    it('should NOT show if supplier pricing feature is not enabled', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isSupplierPricingEnabled$ = of(false);
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      expect(component.header.showGetPriceButton).toBeFalsy();
    });

    it('should disable when no items selected from summary grid', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.onSelectionChanges([]);
      fixture.detectChanges();
      expect(component.header.disableGetPriceButton).toBeTruthy();
    });

    it('should enable when items selected from summary grid', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;

      component.onSelectionChanges(<any[]>[{ id: ['123'] }]);
      fixture.detectChanges();
      expect(component.header.disableGetPriceButton).toBeFalsy();
    });

    it('should publish items for distributor pricing', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('estimate-id-1');
      spyOn(stateService, 'publishItemsForDistributorPricing');
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.selectedItems = [
        {
          id: ['1', '2'],
          itemId: 'item-id-1',
          itemDescription: 'item-description-1',
          quantity: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
          catalog: Catalog.Assemblies,
          priceTotal: 101,
        },
        {
          id: ['3', '4'],
          itemId: 'item-id-2',
          itemDescription: 'item-description-2',
          quantity: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
          catalog: Catalog.TopazNaElectrical,
          priceTotal: 102,
        },
        {
          id: ['5', '6'],
          itemId: 'item-id-3',
          itemDescription: 'item-description-3',
          quantity: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
          catalog: Catalog.BuildingData,
          priceTotal: 103,
        },
      ];

      const summaryHeaderComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);
      fixture.detectChanges();
      summaryHeaderComponent.getPricesTriggered.emit();

      expect(stateService.publishItemsForDistributorPricing).toHaveBeenCalledWith('hcui', 'estimate-id-1', <
        PricingItem[]
      >[
        {
          itemId: 'item-id-1',
          itemDescription: 'item-description-1',
          size: '1',
          priceLaborUnit: '1',
          quantity: 1,
          source: 'TopazId',
          budget: 101,
        },
        {
          itemId: 'item-id-2',
          itemDescription: 'item-description-2',
          size: '1',
          priceLaborUnit: '1',
          quantity: 1,
          source: 'TopazId',
          budget: 102,
        },
        {
          itemId: 'item-id-3',
          itemDescription: 'item-description-3',
          size: '1',
          priceLaborUnit: '1',
          quantity: 1,
          source: 'BuildingData',
          budget: 103,
        },
      ]);
    });

    it('should show busy spinner while publishing selected items for distributor pricing', () => {
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.selectedItems = [
        {
          id: ['1', '2'],
          itemId: 'item-id-1',
          itemDescription: 'item-description-1',
          quantity: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
          estimateId: 'estimate-id-1',
        },
      ];

      const summaryHeaderComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);
      fixture.detectChanges();
      summaryHeaderComponent.getPricesTriggered.emit();
      fixture.detectChanges();

      const mepBusyComponent = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);
      expect(mepBusyComponent.mepBusy).toBeTruthy();
    });

    it('should navigate to distributor pricing page after publish items for distributor pricing got success', () => {
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      const publishItemsSuccessSubject = new Subject();
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingSuccess$ = publishItemsSuccessSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.selectedItems = [
        {
          id: ['1', '2'],
          itemId: 'item-id-1',
          itemDescription: 'item-description-1',
          quantity: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
          estimateId: 'estimate-id-1',
        },
      ];
      const summaryHeaderComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);
      fixture.detectChanges();
      summaryHeaderComponent.getPricesTriggered.emit();

      publishItemsSuccessSubject.next({});

      expect(router.navigate).toHaveBeenCalledWith(['/summary/pricing']);
    });

    it('should stop busy spinner after publish items for distributor pricing got success', () => {
      const publishItemsSuccessSubject = new Subject();
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingSuccess$ = publishItemsSuccessSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.selectedItems = [
        {
          id: ['1', '2'],
          itemId: 'item-id-1',
          itemDescription: 'item-description-1',
          quantity: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
          estimateId: 'estimate-id-1',
        },
      ];
      const summaryHeaderComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);
      fixture.detectChanges();
      summaryHeaderComponent.getPricesTriggered.emit();

      publishItemsSuccessSubject.next({});
      fixture.detectChanges();

      const mepBusyComponent = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);
      expect(mepBusyComponent.mepBusy).toBeFalsy();
    });

    it('should stop busy spinner if publish items for distributor pricing failed', () => {
      const publishItemsFailureSubject = new Subject();
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingFailure$ = publishItemsFailureSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.selectedItems = [
        {
          id: ['1', '2'],
          itemId: 'item-id-1',
          itemDescription: 'item-description-1',
          quantity: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
          estimateId: 'estimate-id-1',
        },
      ];
      const summaryHeaderComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);
      fixture.detectChanges();
      summaryHeaderComponent.getPricesTriggered.emit();

      publishItemsFailureSubject.next({});
      fixture.detectChanges();

      const mepBusyComponent = fixture.debugElement.query(By.directive(BusyDirective)).injector.get(BusyDirective);
      expect(mepBusyComponent.mepBusy).toBeFalsy();
    });

    it('should show error toast if publish items for distributor pricing failed', () => {
      const publishItemsFailureSubject = new Subject();
      const stateService = TestBed.inject(StateService);
      stateService.isPublishItemsForDistributorPricingFailure$ = publishItemsFailureSubject.asObservable();
      const fixture = TestBed.createComponent(SummaryNewComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.selectedItems = [
        {
          id: ['1', '2'],
          itemId: 'item-id-1',
          itemDescription: 'item-description-1',
          quantity: 1,
          priceLaborUnitDisplayValue: '1',
          sizeString: '1',
          estimateId: 'estimate-id-1',
        },
      ];

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate').and.returnValue('failed message');

      const summaryHeaderComponent = fixture.debugElement
        .query(By.directive(SummaryHeaderComponent))
        .injector.get(SummaryHeaderComponent);
      fixture.detectChanges();
      summaryHeaderComponent.getPricesTriggered.emit();

      publishItemsFailureSubject.next({});
      fixture.detectChanges();

      expect(toastService.error).toHaveBeenCalledWith('failed message');
    });
  });
});
