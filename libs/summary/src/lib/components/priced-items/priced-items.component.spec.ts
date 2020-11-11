import { SummaryFacade } from "../../+state/summary.facade";
import { of, BehaviorSubject } from "rxjs";
import { TestBed, async } from "@angular/core/testing";
import { PricedItemsComponent } from "./priced-items.component";
import { DevextremeTestDoublesModule, DxoExportTestDoubleComponent } from "@hcworkspace/devextreme-test-doubles";
import { ApplyDiscountComponent } from "../apply-discount/apply-discount.component";
import { Directive, Input, Pipe, PipeTransform, Component, forwardRef } from "@angular/core";
import { UiCommonTestDoublesModule } from "@hcworkspace/ui-common";
import { PricedItem } from "../../models/priced-item.model";
import { By } from "@angular/platform-browser";
import { PricedItemsOrderService } from "../../services/priced-items-order.service";
import { PricedItemViewModel } from "./priced-item.view-model";
import { StateService } from "../../application-services/state.service";
import { PriceUpdateStatus } from "../../models/price-update-status.enum";
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { Currency } from "@hcworkspace/utils-common";
import { FormsModule, NG_ASYNC_VALIDATORS, AbstractControl, NgForm } from '@angular/forms';
import { ApplicationSettingsFacade } from "@hcworkspace/application-settings";
import { RouterTestingModule } from "@angular/router/testing";

@Directive({ selector: '[mepBusy]' })
class BusyStubDirective {
  @Input() mepBusy;
  @Input() mepBusySize;
}

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[routerLink]'
})
class RouterLinkTestDoubleDirective {
  @Input() routerLink;
}

@Directive({
  // tslint:disable-next-line:directive-selector
  selector: '[uniqueQuoteName]',
  providers: [
    {
      provide: NG_ASYNC_VALIDATORS,
      useExisting: forwardRef(() => UniqueQuoteNameValidatorStubDirective),
      multi: true
    }
  ]
})

class UniqueQuoteNameValidatorStubDirective {
  // tslint:disable-next-line: no-input-rename
  @Input('uniqueQuoteName') originalName;
  validate = (control: AbstractControl) => control.value === 'NON-UNIQUE-SUBJECT' ? of({ uniqueName: true }) : of(null);
}

@Component({ selector: 'mep-grouping', template: '' })
class MepGroupingTestDoubleComponent {
  @Input() availableColumns;
  @Input() selectedColumns;
}

const testForm = <NgForm>{
  resetForm() {}
}
@Component({ selector: 'mep-send-quote', template: '' })
class MepSendQuoteTestDoubleComponent {
  submitQuoteForm = testForm;
  startEditSubject() { };
}

@Pipe({ name: 'localeAwareFormatter' })
class LocaleFormatterPipeStub implements PipeTransform {
  transform(value: string, ...args: any[]) { }
}

@Component({ selector: 'mep-missing-information-warning-box', template: '' })
class WarningBoxTestDoubleComponent { }

@Component({ selector: 'mep-price-update-information-box', template: '' })
class PriceUpdateTestDoubleComponent {
}

@Directive({ selector: '[featureToggle]' })
class FeatureToggleStubDirective {
  @Input() featureToggle;
}

describe('Priced items component', () => {
  beforeEach(async(() => {
    const summaryFacade = <any>{
      summary$: of(),
      vendors$: of(),
      selectedPricedItemIds$: of(),
      selectedPricedItems$: of(),
      pricedItems$: of(),
      summaryLoaded$: of(),
      priceUpdateStatus$: of(),
      applyPricingUpdate() { },
      loadSummary() { },
      updatePricedItemDiscountMultiplier() { },
      updatePricedItemNetPrice() { },
      updatePricedItemLaborHours() { },
      updatePricedItemVendor() { },
      updateSelectedPricedItems() { },
      saveSummary() { },
      saveAndRefreshPage() { },
      sendQuoteRequest() { },
      loadContacts() { }
    };

    const pricedItemsOrderServiceFacade = <any>{
      compareItemTypes() { return; },
      getItemTypeIndex() { return; }
    }

    const stateServiceStub = <any>{
      userId$: of(),
      sessionToken$: of({ name: "test", email: "test@test.test" }),
      currency$: of(),
      isUKLicense$: of(false),
      isEUContent$: of(false),
      isLuckinsPriceUpdateSuccess$: of(true),
      isLuckinsPriceUpdateFailed$: of(),
      isLuckinsPriceUpdatePending$: of(),
      isLuckinsPriceUpdateUndefined$: of(),
      luckinsCheckForPriceUpdate() { },
      luckinsCancelCheckForPriceUpdate() { },
      applyPriceUpdateForLuckinsItems() { },
      isCHLicense$: of(false),
      hideSystems$: of(false),
      isFeatureContacts$: of(false)
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      companySettings$: of(<any>{ region: 'US', industry: 'Mechanical' })
    }

    TestBed.configureTestingModule({
      declarations: [
        PricedItemsComponent,
        WarningBoxTestDoubleComponent,
        ApplyDiscountComponent,
        RouterLinkTestDoubleDirective,
        LocaleFormatterPipeStub,
        MepGroupingTestDoubleComponent,
        PriceUpdateTestDoubleComponent,
        BusyStubDirective,
        MepSendQuoteTestDoubleComponent,
        UniqueQuoteNameValidatorStubDirective,
        FeatureToggleStubDirective
      ],
      imports: [
        DevextremeTestDoublesModule,
        UiCommonTestDoublesModule,
        FormsModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        RouterTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        PricedItemsComponent,
        { provide: SummaryFacade, useFactory: () => summaryFacade },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: PricedItemsOrderService, useFactory: () => pricedItemsOrderServiceFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub }
      ]
    }).compileComponents();
  }));



  it('should be created', () => {
    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

    expect(subject).toBeTruthy();
  });

  it('should be created with vendor quotes', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.pricedItems$ = of(<any>[
      { id: '1', vendorQuotes: [{}] }
    ]);

    summaryFacade.vendors$ = of(<any>[{}]);
    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

    expect(subject).toBeTruthy();
  });

  it('should be created with no vendor quotes', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.pricedItems$ = of(<any>[
      { id: '1', vendorQuotes: [{}] }
    ]);

    summaryFacade.vendors$ = of(undefined);
    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

    expect(subject).toBeTruthy();
  });

  it('should be created with selected priced items', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.selectedPricedItems$ = of(<any>[<PricedItem>{ id: 'priced-item-1' }]);

    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

    expect(subject).toBeTruthy();
  });

  it('should be created with no selected priced items', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.selectedPricedItems$ = of(undefined);

    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

    expect(subject).toBeTruthy();
  });

  it('should configure column options', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.vendors$ = of(<any>[{}]);

    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
    subject.lookupColumnOptions.onCustomItemCreating({ vendor: { text: '' } });

    expect(subject).toBeTruthy();
  });

  it('should display the busy indicator while the update status is pending and summary has not been loaded', async () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.saveSummary = () => { };

    const summaryLoaded$ = new BehaviorSubject(false);
    summaryFacade.summaryLoaded$ = summaryLoaded$;

    const priceUpdateStatus$ = new BehaviorSubject(PriceUpdateStatus.Pending);
    summaryFacade.priceUpdateStatus$ = priceUpdateStatus$;

    const stateService = TestBed.inject(StateService);
    stateService.isLuckinsPriceUpdatePending$ = of(false);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const subject: PricedItemsComponent = fixture.componentInstance;

    const emits = [];
    subject.showBusy$.subscribe(e => emits.push(e));

    fixture.detectChanges();

    expect(emits[0]).toBeTruthy();

    priceUpdateStatus$.next(PriceUpdateStatus.Undefined);
    expect(emits[1]).toBeTruthy();

    summaryLoaded$.next(true);
    expect(emits[2]).toBeFalsy();
  });

  it('should display the busy indicator while the luckins price update status is pending and summary has not been loaded', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.saveSummary = () => { };

    const summaryLoaded$ = new BehaviorSubject(false);
    summaryFacade.summaryLoaded$ = summaryLoaded$;
    summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Undefined);

    const stateService = TestBed.inject(StateService);
    const isLuckinsPriceUpdatePending$ = new BehaviorSubject(true);
    stateService.isLuckinsPriceUpdatePending$ = isLuckinsPriceUpdatePending$;

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const subject: PricedItemsComponent = fixture.componentInstance;

    const emits = [];
    subject.showBusy$.subscribe(e => emits.push(e));

    fixture.detectChanges();

    expect(emits[0]).toBeTruthy();

    isLuckinsPriceUpdatePending$.next(false);
    expect(emits[1]).toBeTruthy();

    summaryLoaded$.next(true);
    expect(emits[2]).toBeFalsy();
  });

  it('should apply the vendor update when vendor changed', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemVendor').and.callThrough();
    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
    const model = new PricedItemViewModel();
    model.addItem(<any>{ id: 1 });
    model.addItem(<any>{ id: 2 });

    subject.dataSourceUpdating({ vendor: "Sears" }, model);

    expect(summaryFacadeSpy).toHaveBeenCalledWith([1, 2], "Sears");
  })

  it('should apply the modified discount multiplier to all items that have been rolled up when the discount multiplier is changed', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemDiscountMultiplier').and.callThrough();
    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
    const model = new PricedItemViewModel();
    model.addItem(<any>{ id: 1 });
    model.addItem(<any>{ id: 2 });

    const update = { discountMultiplier: 0.75 };
    subject.dataSourceUpdating(update, model);

    expect(summaryFacadeSpy).toHaveBeenCalledWith([1, 2], 0.75);
  })

  it('should apply the modified net price to all items that have been rolled up when the net price is changed', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemNetPrice').and.callThrough();
    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
    const model = new PricedItemViewModel();
    model.addItem(<any>{ id: 1 });
    model.addItem(<any>{ id: 2 });

    subject.dataSourceUpdating({ netPrice: 0.75 }, model);

    expect(summaryFacadeSpy).toHaveBeenCalledWith([1, 2], 0.75);
  })

  it('should apply the update labor hours to all items that have been rolled up when the total labor hours is changed', () => {
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
    const model = new PricedItemViewModel();
    model.addItem(<any>{ id: 1 });
    model.addItem(<any>{ id: 2 });

    subject.dataSourceUpdating({ laborHours: 5.0 }, model);
    expect(summaryFacadeSpy).toHaveBeenCalledWith([1, 2], 5.0);
  });

  describe('dataSourceUpdated', () => {
    describe('missingInformationFilterApplied is set to true', () => {
      it('should call clear filters if there are no items with netprice set to 0 and no labor hours set to 0 and the missingInformationFilterApplied is applied', () => {
        const summaryFacade = TestBed.inject(SummaryFacade);
        const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        subject.clearFilter = jasmine.createSpy('clearFilter');
        subject.missingInformationFilterApplied = true;
        const pricedItems = [<any>{ id: 1, netPrice: 0.67, laborHours: 0.5 }, <any>{ id: 2, netPrice: 100, laborHours: 22 }]

        subject.dataSourceUpdated(pricedItems);
        expect(subject.clearFilter).toHaveBeenCalled();
      });

      it('should not call clear filters if there are some items with netprice set to 0 and labor hours greater than 0', () => {
        const summaryFacade = TestBed.inject(SummaryFacade);
        const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        subject.clearFilter = jasmine.createSpy('clearFilter');
        subject.missingInformationFilterApplied = true;
        const pricedItems = [<any>{ id: 1, netPrice: 0.0, laborHours: 0.5 }, <any>{ id: 2, netPrice: 100, laborHours: 22 }]

        subject.dataSourceUpdated(pricedItems);
        expect(subject.clearFilter).not.toHaveBeenCalled();
      });

      it('should not call clear filters if all items with netprice set to 0 and all labor hours greater than 0', () => {
        const summaryFacade = TestBed.inject(SummaryFacade);
        const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        subject.clearFilter = jasmine.createSpy('clearFilter');
        subject.missingInformationFilterApplied = true;
        const pricedItems = [<any>{ id: 1, netPrice: 0.0, laborHours: 0.5 }, <any>{ id: 2, netPrice: 0.00, laborHours: 22 }]

        subject.dataSourceUpdated(pricedItems);
        expect(subject.clearFilter).not.toHaveBeenCalled();
      });

      it('should not call clear filters if all items with netprice set to 0 and 1 item with labor hours greater than 0', () => {
        const summaryFacade = TestBed.inject(SummaryFacade);
        const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        subject.clearFilter = jasmine.createSpy('clearFilter');
        subject.missingInformationFilterApplied = true;
        const pricedItems = [<any>{ id: 1, netPrice: 0.0, laborHours: 0.0 }, <any>{ id: 2, netPrice: 0.00, laborHours: 22 }]

        subject.dataSourceUpdated(pricedItems);
        expect(subject.clearFilter).not.toHaveBeenCalled();
      });

      it('should not call clear filters if all items labor hours set to 0 and 1 netPrice greater than 0', () => {
        const summaryFacade = TestBed.inject(SummaryFacade);
        const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        subject.clearFilter = jasmine.createSpy('clearFilter');
        subject.missingInformationFilterApplied = true;
        const pricedItems = [<any>{ id: 1, netPrice: 0.01, laborHours: 0.0 }, <any>{ id: 2, netPrice: 0.00, laborHours: 0 }]

        subject.dataSourceUpdated(pricedItems);
        expect(subject.clearFilter).not.toHaveBeenCalled();
      });
    });

    it('should not call clear filters if there are no items with netprice set to 0 and no labor hours set to 0 but the missingInformationFilterApplied is false', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const summaryFacadeSpy = spyOn(summaryFacade, 'updatePricedItemLaborHours').and.callThrough();
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.clearFilter = jasmine.createSpy('clearFilter');
      subject.missingInformationFilterApplied = false;
      const pricedItems = [<any>{ id: 1, netPrice: 0.67, laborHours: 0.5 }, <any>{ id: 2, netPrice: 100, laborHours: 22 }]

      subject.dataSourceUpdated(pricedItems);
      expect(subject.clearFilter).not.toHaveBeenCalled();
    });
  });

  describe('export data', () => {
    it('should show the unit column when export is starting', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const eventData = {
        component: {
          beginUpdate() { },
          columnOption() { },
        }
      }
      const optionsSpy = spyOn(eventData.component, 'columnOption');

      // Act
      subject.onExporting(eventData);

      // Asert
      expect(optionsSpy).toHaveBeenCalledWith("pricePerUnit", "visible", true)
    })

    it('should hide the labor factor column when the export is starting', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const eventData = {
        component: {
          beginUpdate() { },
          columnOption() { },
        }
      }
      const optionsSpy = spyOn(eventData.component, 'columnOption');

      // Act
      subject.onExporting(eventData);

      // Asert
      expect(optionsSpy).toHaveBeenCalledWith("pricePerUnit", "visible", true)
    })

    it('should hide the unit column when export has finished', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const eventData = {
        component: {
          endUpdate() { },
          columnOption() { },
        }
      }
      const optionsSpy = spyOn(eventData.component, 'columnOption');

      // Act
      subject.onExported(eventData);

      // Assert
      expect(optionsSpy).toHaveBeenCalledWith("pricePerUnit", "visible", false)
    })

    it('should hide the price unit column when export has started', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const eventData = {
        component: {
          endUpdate() { },
          columnOption() { },
        }
      }
      const optionsSpy = spyOn(eventData.component, 'columnOption');

      subject.onExported(eventData);

      expect(optionsSpy).toHaveBeenCalledWith("pricePerUnit", "visible", false)
    })

    it('should ONLY blank values for the discount multiplier field', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const exportArgs = {
        gridCell: {
          rowType: 'data',
          column: { dataField: 'otherField' },
          data: { price: 0 }
        },
        value: 10
      }

      subject.customizeExcelCell(exportArgs);
      expect(exportArgs.value).toBe(10);
    });

    it('should ONLY blank values for the discount multiplier field when the item price is 0', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const exportArgs = {
        gridCell: {
          rowType: 'data',
          column: { dataField: 'discountMultiplier' },
          data: { price: 0 }
        },
        value: 10
      }

      exportArgs.gridCell.data.price = 1
      subject.customizeExcelCell(exportArgs);
      expect(exportArgs.value).toBe(10);

      exportArgs.gridCell.data.price = 0
      subject.customizeExcelCell(exportArgs);
      expect(exportArgs.value).toBeUndefined();
    });

    const fieldNumFormats = [
      { field: 'discountMultiplier', numberFormat: '0.000' },
      { field: 'laborHours', numberFormat: '#,##0.000' },
      { field: 'totalLabor', numberFormat: '#,##0.000' },
      { field: 'quantity', numberFormat: '#,##0.00' },
      { field: 'price', numberFormat: '#,##0.00' },
      { field: 'netPrice', numberFormat: '#,##0.00' },
      { field: 'totalPrice', numberFormat: '#,##0.00' }
    ];
    for (const data of fieldNumFormats) {
      it(`should set ${data.field}'s number format to ${data.numberFormat}.`, () => {
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        const exportArgs = {
          gridCell: {
            rowType: 'data',
            column: { dataField: data.field },
            data: { price: 0 }
          },
          numberFormat: '0'
        };

        subject.customizeExcelCell(exportArgs);
        expect(exportArgs.numberFormat).toBe(data.numberFormat);
      });
    }
  });

  describe('grid functions', () => {
    it('should hide the labor factor column after the export is starting', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const eventData = {
        component: {
          beginUpdate() { },
          columnOption() { },
        }
      }
      const optionsSpy = spyOn(eventData.component, 'columnOption');

      // Act
      subject.onExporting(eventData);

      // Assert
      expect(optionsSpy).toHaveBeenCalledWith("laborFactor", "visible", false);
    })

    it('should hide the unit column after the export has finished', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const eventData = {
        component: {
          endUpdate() { },
          columnOption() { },
        }
      }
      const optionsSpy = spyOn(eventData.component, 'columnOption');

      // Act
      subject.onExported(eventData);

      // Assert
      expect(optionsSpy).toHaveBeenCalledWith("pricePerUnit", "visible", false);
    })

    it('should show the labor factor column after the export has finished', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const eventData = {
        component: {
          endUpdate() { },
          columnOption() { },
        }
      }
      const optionsSpy = spyOn(eventData.component, 'columnOption');

      // Act
      subject.onExported(eventData);

      // Assert
      expect(optionsSpy).toHaveBeenCalledWith("laborFactor", "visible", true);
    })

    it('should add the group by template to the beginning of the toolbar', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const args = { toolbarOptions: { items: [{ name: 'exportButton' }] } };
      subject.onToolbarPreparing(args)
      expect(args.toolbarOptions.items[0]).toEqual(<any>{ location: 'before', template: 'groupPicker' });
    });

    //HON-3696 remove excel icon export button. whether isExportButtonEnabled value passing to export component is right
    it('Should check excel export button enabled or not', () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.isExportButtonEnabled = true;
      fixture.detectChanges();
      let dataGridExport = fixture.debugElement.query(By.directive(DxoExportTestDoubleComponent)).injector.get(DxoExportTestDoubleComponent);
      expect(dataGridExport.enabled).toBeTruthy();

      component.isExportButtonEnabled = false;
      fixture.detectChanges();
      dataGridExport = fixture.debugElement.query(By.directive(DxoExportTestDoubleComponent)).injector.get(DxoExportTestDoubleComponent);
      expect(dataGridExport.enabled).toBeFalsy();
    })
  });

  it('formatPriceSummaryTotal, should format the price summary totals to two decimal places when the value is a whole number', () => {
    // Arrange
    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const eventData = { value: '100' }

    // Act
    const result = component.formatPriceSummaryTotal(eventData);

    // Assert
    expect(result).toEqual("100.00");
  })

  it('formatLaborSummaryTotal, should format the labour summary totals to two decimal places when the value is a whole number', () => {
    // Arrange
    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const eventData = { value: '100' }

    // Act
    const result = component.formatLaborSummaryTotal(eventData);

    // Assert
    expect(result).toEqual("100.000");
  })

  describe('isWarningNecessary', () => {
    it('should return true if datafield is netPrice and cell value is undefined', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isWarningNecessary({
        value: undefined,
        column: {
          dataField: 'netPrice'
        }
      }
      )).toEqual(true);
    });

    it('should return true if datafield is netPrice and cell value is 0', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isWarningNecessary({
        value: 0,
        column: {
          dataField: 'netPrice'
        }
      }
      )).toEqual(true);
    });

    it('should return true if datafield is laborHours and cell value is undefined', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isWarningNecessary({
        value: undefined,
        column: {
          dataField: 'laborHours'
        }
      }
      )).toEqual(true);
    });

    it('should return true if datafield is laborHours and cell value is 0', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isWarningNecessary({
        value: 0,
        column: {
          dataField: 'laborHours'
        }
      }
      )).toEqual(true);
    });

    it('should return false if datafield is laborHours and cell value is more than 0', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isWarningNecessary({
        value: 1,
        column: {
          dataField: 'laborHours'
        }
      }
      )).toEqual(false);
    });

    it('should return false if datafield is netPrice and cell value is more than 0', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isWarningNecessary({
        value: 1,
        column: {
          dataField: 'netPrice'
        }
      }
      )).toEqual(false);
    });

    it('should return false if datafield is not netPrice or laborHours and cell value is 0', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isWarningNecessary({
        value: 0,
        column: {
          dataField: 'other'
        }
      }
      )).toEqual(false);
    });
  });

  describe('isManuallyChanged', () => {
    it('should return false if cell is not editable', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isManuallyChanged({ column: { allowEditing: false } })).toEqual(false);
    });

    it('should return false if cell is editable but value has not been changed', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isManuallyChanged({
        data: {
          field: 10,
          fieldManuallyChanged: false
        },
        column: {
          allowEditing: true, dataField: 'field'
        }
      }
      )).toEqual(false);

    });

    it('should return true if cell is editable and value has not been changed', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      expect(subject.isManuallyChanged({
        data: {
          field: 20,
          fieldManuallyChanged: true
        },
        column: {
          allowEditing: true, dataField: 'field'
        }
      }
      )).toEqual(true);
    });
  });

  describe('isPriceChanged$', () => {
    it('should return an observable that emits false if the field is not price', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const result = subject.isPriceChanged$({ column: { dataField: 'other' }, data: { isPriceChanged: true } });

      const emissions = [];
      result.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false])
    });

    it('should return an observable that emits false if the price has not changed', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const result = subject.isPriceChanged$({ column: { dataField: 'price' }, data: { isPriceChanged: false } });

      const emissions = [];
      result.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false])
    });

    it('should return an observable that emits true if the price has changed and the priceUpdateStatus is Success for US license', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Success);

      const result = subject.isPriceChanged$({ column: { dataField: 'price' }, data: { isPriceChanged: true } });

      const emissions = [];
      result.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([true]);
    });

    it('should return an observable that emits false if the price has changed and the priceUpdateStatus is not Success for US license', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.priceUpdateStatus$ = of(PriceUpdateStatus.Pending);

      const result = subject.isPriceChanged$({ column: { dataField: 'price' }, data: { isPriceChanged: true } });

      const emissions = [];
      result.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false]);
    });

    it('should return an observable that emits true if the price has changed and the isLuckinsPriceUpdateSuccess$ is true for UK/CH license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLuckinsPriceUpdateSuccess$ = of(true);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.isEUContent = true;
      const result = subject.isPriceChanged$({ column: { dataField: 'price' }, data: { isPriceChanged: true } });

      const emissions = [];
      result.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([true]);
    });

    it('should return an observable that emits false if the price has changed and the isLuckinsPriceUpdateSuccess$ is false for UK/CH license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLuckinsPriceUpdateSuccess$ = of(false);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.isEUContent = true;
      const result = subject.isPriceChanged$({ column: { dataField: 'price' }, data: { isPriceChanged: true } });

      const emissions = [];
      result.subscribe(v => emissions.push(v));
      expect(emissions).toEqual([false]);
    });
  });

  describe('sortPricedItemsByItemType', () => {
    it('should call compareItemTypes in the PricedItemsOrderService', () => {
      const pricedItemsOrderServiceFacade = TestBed.inject(PricedItemsOrderService);
      const compareSpy = spyOn(pricedItemsOrderServiceFacade, 'compareItemTypes').and.callThrough();
      const subject = TestBed.inject(PricedItemsComponent);

      const item1 = { subProductName: 'subProductName1', itemType: 'item1' };
      const item2 = { subProductName: 'subProductName1', itemType: 'item1' };

      subject.sortPricedItemsByItemType(item1, item2);
      expect(compareSpy).toHaveBeenCalledWith(item1, item2);
    });
  });

  describe('getItemTypeSortValue', () => {
    it('should create an item which includes the sub product name and item type for sort comparison', () => {

      const subject = TestBed.inject(PricedItemsComponent);
      expect(subject.getItemTypeSortValue({ subProductName: 'Sub Product Name', itemType: 'Item Type', })).toEqual({ subProductName: 'Sub Product Name', itemType: 'Item Type', });
    });
  });

  describe('onContentReady', () => {
    it('should ONLY re-expand groups that were in an expanded state before the grid refreshed', async () => {
      // Arrange
      const fixture = TestBed.createComponent(PricedItemsComponent);
      fixture.detectChanges();
      const subject: PricedItemsComponent = fixture.componentInstance;

      const dataSourceStub = <any>{
        sort: () => [],
        load: () => { }
      };
      spyOn(subject.dataGrid.instance, 'getDataSource').and.returnValue(dataSourceStub);

      subject.groupRowState = {
        'grouped-row-1': <any>{ key: ['grouped-row-1'], isExpanded: true },
        'grouped-row-1,grouped-row-2': <any>{ key: ['grouped-row-1', 'grouped-row-2'], isExpanded: true },
        'grouped-row-3': <any>{ key: ['grouped-row-3'], isExpanded: false }
      }

      const eventData = {
        component: {
          expandRow() { }
        }
      };

      const expandSpy = spyOn(eventData.component, 'expandRow');

      // Act
      subject.onContentReady(eventData);

      // Assert
      expect(expandSpy).toHaveBeenCalledTimes(2);

      expect<string[][]>(expandSpy.calls.allArgs()).toEqual([
        [['grouped-row-1']],
        [['grouped-row-1', 'grouped-row-2']]
      ]);
    });
  });

  describe('Row expand/collapse', () => {
    it('should expand row when expanding', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = { 'grouped-row-1': <any>{ key: ['grouped-row-1'], isExpanded: false } };

      subject.onRowExpanding({ key: 'grouped-row-1' });

      expect(subject.groupRowState).toEqual({ 'grouped-row-1': <any>{ key: ['grouped-row-1'], isExpanded: true } });
    });

    it('should expand row when collapsing', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = { 'grouped-row-1': <any>{ key: ['grouped-row-1'], isExpanded: true } };

      subject.onRowCollapsing({ key: 'grouped-row-1' });

      expect(subject.groupRowState).toEqual({ 'grouped-row-1': <any>{ key: ['grouped-row-1'], isExpanded: false } });
    });
  });

  describe('Grouped Columns', () => {
    it('should return column indices if any grouped columns', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const gridComponent = {
        columnCount: () => 1,
        columnOption: () => 0
      };

      const colNames = subject.getGroupedColumns(gridComponent);

      expect(colNames).toEqual([0]);
    });

    it('should return no column indices if no grouped columns', () => {
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const gridComponent = {
        columnCount: () => 1,
        columnOption: () => -1
      };

      const colNames = subject.getGroupedColumns(gridComponent);

      expect(colNames).toEqual([]);
    });
  });

  describe('onCellPrepared', () => {
    it('should be called', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const component = { onCellPrepared() { } };
      const onCellPreparedlSpy = spyOn(component, 'onCellPrepared');
      subject.pickedGroups$.next(["sendQuoteModelSubject"]);

      // Act
      const onCellPreparedArgs = { rowType: "group", cellElement: '', column: { dataField: "vendor" }, row: { data: { items: { id: "123" } } } };
      subject.onCellPrepared(onCellPreparedArgs);

      // Assert
      expect(onCellPreparedlSpy).not.toHaveBeenCalled();
    });

    it('should configure the vendor dropdown for the vendor column only when grouped', () => {
      const summaryFacade = TestBed.inject(SummaryFacade) as SummaryFacade;
      summaryFacade.vendors$ = of([]);

      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject: PricedItemsComponent = fixture.componentInstance;
      subject.pickedGroups$.next(["sendQuoteModelSubject"]);

      subject.onCellPrepared({ rowType: "row" });
      expect(subject.currentSelectBox).toBeUndefined();

      subject.onCellPrepared({ rowType: "group", cellElement: '', column: { dataField: "other-column" }, row: { data: { items: [] } } });
      expect(subject.currentSelectBox).toBeUndefined();

      subject.onCellPrepared({ rowType: "group", cellElement: '', column: { dataField: "vendor" }, row: { data: { items: [] } } });
      expect(subject.currentSelectBox).toBeDefined();
    });

    it('should add the new vendor to the list of vendors', () => {
      // Arrange
      const summaryFacade = TestBed.inject(SummaryFacade) as SummaryFacade;
      summaryFacade.vendors$ = of([]);

      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject: PricedItemsComponent = fixture.componentInstance;

      subject.pickedGroups$.next(["sendQuoteModelSubject"]);

      // Act
      const onCellPreparedArgs = { rowType: "group", cellElement: '', column: { dataField: "vendor" }, row: { data: { items: [] } } };
      subject.onCellPrepared(onCellPreparedArgs);
      (<any>subject.currentSelectBox)._options.onCustomItemCreating({ text: 'vendor-name' });

      // Assert
      expect(subject.vendorList).toEqual([{ vendor: 'vendor-name' }]);
    });

    it('should update the current vendor when the vendor is changed in expanded view', () => {
      // Arrange
      const summaryFacade = TestBed.inject(SummaryFacade) as SummaryFacade;
      summaryFacade.updatePricedItemVendor = jasmine.createSpy('updatePricedItemVendor');
      summaryFacade.saveSummary = jasmine.createSpy('saveSummary');

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.pickedGroups$.next(["sendQuoteModelSubject"]);

      // Act
      const onCellPreparedArgs = { rowType: "group", cellElement: '', column: { dataField: "vendor" }, row: { data: { items: [{ id: '123' }] } } };
      subject.onCellPrepared(onCellPreparedArgs);
      (<any>subject.currentSelectBox)._options.onValueChanged({ value: 'updated-vendor' });

      // Assert
      expect(summaryFacade.updatePricedItemVendor).toHaveBeenCalledWith(['123'], 'updated-vendor');
      expect(summaryFacade.saveSummary).toHaveBeenCalled();
    });

    it('should update the current vendor when the vendor is changed in collapsed view', () => {
      // Arrange
      const summaryFacade = TestBed.inject(SummaryFacade) as SummaryFacade;
      summaryFacade.updatePricedItemVendor = jasmine.createSpy('updatePricedItemVendor');
      summaryFacade.saveSummary = jasmine.createSpy('saveSummary');

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.pickedGroups$.next(["sendQuoteModelSubject"]);

      // Act
      const onCellPreparedArgs = { rowType: "group", cellElement: '', column: { dataField: "vendor" }, row: { data: { collapsedItems: [{ id: "123" }] } } };
      subject.onCellPrepared(onCellPreparedArgs);
      (<any>subject.currentSelectBox)._options.onValueChanged({ value: 'updated-vendor' });

      // Assert
      expect(summaryFacade.updatePricedItemVendor).toHaveBeenCalledWith(['123'], 'updated-vendor');
      expect(summaryFacade.saveSummary).toHaveBeenCalled();
    });
  });

  describe('onOptionChanged', () => {
    it('should reset the group state when ungrouping all columns at once', () => {

      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = { 'Chilled water': <any>{} }

      // Act
      const optionChangedArgs = {
        fullName: 'columns[0].groupIndex',
        previousValue: 0
      };
      subject.onOptionChanged(optionChangedArgs);

      // Assert
      expect(subject.groupRowState).toEqual({});
    });

    it('should reset the group state when ungrouping a single column', () => {

      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = { 'Chilled water': <any>{} }

      // Act
      const optionChangedArgs = {
        fullName: 'columns[0].groupIndex',
        value: -1
      };
      subject.onOptionChanged(optionChangedArgs);

      // Assert
      expect(subject.groupRowState).toEqual({});
    });
  });

  describe('toggleGroupRowSelection', () => {
    it('should not toggle the group rows when checked value is undefined', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

      subject.groupRowState = { 'Chilled water': <any>{ rowKeys: ['1', '2'] } }

      const eventArgs = {
        key: ['Chilled water'],
        component: {
          selectRows() { },
        }
      };

      const selectRowsSpy = spyOn(eventArgs.component, 'selectRows');

      // Act
      subject.toggleGroupRowSelection(undefined, eventArgs);

      // Assert
      expect(selectRowsSpy).not.toHaveBeenCalled();
    })

    it('should select all rows in the group when the checked value is true', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

      subject.groupRowState = { 'Chilled water': <any>{ rowKeys: ['1', '2'] } }

      const eventArgs = {
        key: ['Chilled water'],
        component: {
          selectRows(rows: string[]) { },
        }
      };

      const selectRowsSpy = spyOn(eventArgs.component, 'selectRows');

      // Act
      subject.toggleGroupRowSelection(true, eventArgs);

      // Assert
      expect(selectRowsSpy).toHaveBeenCalledTimes(1);

      const result = selectRowsSpy.calls.argsFor(0)[0];
      expect(result).toEqual(['1', '2']);
    })

    it('should de-select all rows in the group when checked value is false', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = { 'Chilled water': <any>{ rowKeys: ['1', '2'] } }

      const eventArgs = {
        key: ['Chilled water'],
        component: {
          deselectRows(rows: string[]) { },
        }
      };

      const deselectRowsSpy = spyOn(eventArgs.component, 'deselectRows');

      // Act
      subject.toggleGroupRowSelection(false, eventArgs);

      // Assert
      expect(deselectRowsSpy).toHaveBeenCalledTimes(1);

      // MFW
      const result = deselectRowsSpy.calls.argsFor(0)[0];
      expect(result).toEqual(['1', '2']);
    })

    it('should maintain the previously selected rows when selecting rows for the group', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

      subject.groupRowState = { 'Chilled water': <any>{ rowKeys: ['1', '2'] } }

      const eventArgs = {
        key: ['Chilled water'],
        component: {
          selectRows(rows: string[], preserve: boolean) { },
        }
      };

      const selectRowsSpy = spyOn(eventArgs.component, 'selectRows');

      // Act
      subject.toggleGroupRowSelection(true, eventArgs);

      // Assert
      expect(selectRowsSpy).toHaveBeenCalledTimes(1);
      const result = selectRowsSpy.calls.argsFor(0)[1];
      expect(result).toEqual(true);
    });
  })

  describe('isGroupSelected', () => {
    it('should return true when all rows in the group have been selected', () => {
      // Arrange
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.selectedPricedItemIds$ = of(['1', '2']);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = { 'Chilled water': <any>{ rowKeys: ['1', '2'] } }

      const emits = [];
      subject.isGroupSelected({ key: ['Chilled water'] }).subscribe(v => emits.push(v));
      expect(emits).toEqual([true]);
    });

    it('should return false when no rows in the group have been selected', () => {
      // Arrange
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.selectedPricedItemIds$ = of([]);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = { 'Chilled water': <any>{ rowKeys: ['1', '2'] } }

      const emits = [];
      subject.isGroupSelected({ key: ['Chilled water'] }).subscribe(v => emits.push(v));
      expect(emits).toEqual([false]);
    });

    it('should return undefined when only some of the rows in the group have been selected', () => {
      // Arrange
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.selectedPricedItemIds$ = of(['1']);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = { 'Chilled water': <any>{ rowKeys: ['1', '2'] } }

      const emits = [];
      subject.isGroupSelected({ key: ['Chilled water'] }).subscribe(v => emits.push(v));
      expect(emits).toEqual([undefined]);
    });
  })

  describe('onRowPrepared', () => {
    it('should add the groupInfo to state ONLY when a group row is created', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = {}

      const onRowPreparedArgs = { rowType: 'row' }

      const onGroupRowPreparedArgs = {
        component: {
          getDataSource() {
            return {
              store() { return { _array: [] } }
            }
          }
        },
        rowType: 'group',
        key: ['Chilled water'],
        data: { collapsedItems: ['1'] }
      };

      // Act & Assert
      subject.onRowPrepared(onRowPreparedArgs);
      expect(subject.groupRowState).toEqual({});

      subject.onRowPrepared(onGroupRowPreparedArgs);
      expect(subject.groupRowState['Chilled water']).toBeDefined();
    });

    it('should add groupInfo to state with the group key being a string value of the group key array', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = {}

      const onGroupRowPreparedArgs = {
        rowType: 'group',
        key: ['Chilled water', 'Copper'],
        data: { collapsedItems: ['1'] }
      };

      // Act
      subject.onRowPrepared(onGroupRowPreparedArgs);

      expect(subject.groupRowState['Chilled water,Copper']).toBeDefined();
    });

    it('should add groupInfo to state with the group expanded state set to false when the group is collapsed', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = {}

      const onGroupRowPreparedArgs = {
        rowType: 'group',
        key: ['Chilled water', 'Copper'],
        data: { collapsedItems: ['1'] }
      };

      // Act
      subject.onRowPrepared(onGroupRowPreparedArgs);

      expect(subject.groupRowState['Chilled water,Copper'].isExpanded).toBeFalsy();
    });

    it('should identify expanded rows for the group being created', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = {}

      const onGroupRowPreparedArgs = {
        rowType: 'group',
        key: ['Chilled water'],
        data: { items: [{ id: '1' }] }
      };

      // Act
      subject.onRowPrepared(onGroupRowPreparedArgs);

      expect(subject.groupRowState['Chilled water'].rowKeys).toEqual(['1']);
    });

    it('should identify collapsed rows for the group being created', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = {}

      const onGroupRowPreparedArgs = {
        rowType: 'group',
        key: ['Chilled water'],
        data: { collapsedItems: [{ id: '1' }] }
      };

      // Act
      subject.onRowPrepared(onGroupRowPreparedArgs);

      expect(subject.groupRowState['Chilled water'].rowKeys).toEqual(['1']);
    });

    it('should identify child rows for the group being created', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.groupRowState = {}

      const onGroupRowPreparedArgs = {
        rowType: 'group',
        key: ['Chilled water'],
        data: {
          collapsedItems: [{ id: '1' }, { items: [{ id: '1.1' }] }]
        }
      };

      // Act
      subject.onRowPrepared(onGroupRowPreparedArgs);

      expect(subject.groupRowState['Chilled water'].rowKeys).toEqual(['1', '1.1']);
    });
  });

  describe('onEditorPreparing', () => {
    it('should ONLY disable editing of the discount multiplier cell when the row being edited is discount multiplier and the item price is 0', () => {

      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const component = { cancelEditData() { } };
      const cancelSpy = spyOn(component, 'cancelEditData');

      // Act
      let onEditorPreparingArgs = { dataField: 'otherField', component: component, row: {}, editorOptions: {} };
      subject.onEditorPreparing(onEditorPreparingArgs);
      expect(cancelSpy).not.toHaveBeenCalled();

      onEditorPreparingArgs = { dataField: 'discountMultiplier', component: component, row: { data: { price: 0 } }, editorOptions: {} };
      subject.onEditorPreparing(onEditorPreparingArgs);
      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should highlight the entire value for editing value', () => {
      // Arrange
      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      const texteditorInput = { select: () => { } };
      const selectInputTextSpy = spyOn(texteditorInput, 'select');

      const onEditorPreparing = { editorOptions: { onFocusIn: null } }
      const editorFocusArgs = { element: { querySelector: () => texteditorInput } }

      // Act
      subject.onEditorPreparing(onEditorPreparing);
      onEditorPreparing.editorOptions.onFocusIn(editorFocusArgs);

      // Assert
      expect(selectInputTextSpy).toHaveBeenCalled();
    });

    const data = [
      { keyPress: 'ArrowDown', prevent: true },
      { keyPress: 'ArrowUp', prevent: true },
      { keyPress: 'AnyOtherKey', prevent: false },
    ];
    for (const key of data) {
      it(`should ${key.prevent ? 'prevent' : 'allow'} the value to be changed when pressing ${key.keyPress}`, () => {
        // Arrange
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        const keyDownEvent = { key: key.keyPress, stopPropagation: () => { } };
        const stopSpy = spyOn(keyDownEvent, 'stopPropagation')

        const onEditorPreparingArgs = { editorOptions: { onKeyDown: null } }
        const keyDownArgs = { event: keyDownEvent }

        // Act
        subject.onEditorPreparing(onEditorPreparingArgs);
        onEditorPreparingArgs.editorOptions.onKeyDown(keyDownArgs);

        // Assert
        expect(stopSpy.calls.count()).toBe(key.prevent ? 1 : 0);
      });
    }
  })

  it('onSelectionChanged should call the facade to update the selected items ', () => {
    const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
    const summaryFacade = TestBed.inject(SummaryFacade);
    const summaryFacadeSpy = spyOn(summaryFacade, 'updateSelectedPricedItems').and.callFake(() => { });

    const eventData = {
      selectedRowKeys: ['item-1', 'item-2']
    }

    subject.onSelectionChanged(eventData);

    expect(summaryFacadeSpy).toHaveBeenCalledWith(eventData.selectedRowKeys);
  });

  describe('totalLaborHours$', () => {
    it('should be an observable of the total labour hours for all priced items.', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.totalLaborHours$ = of(10);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

      const emits = [];
      subject.totalLaborHours$.subscribe(v => emits.push(v));

      expect(emits).toEqual([10]);
    });
  });

  describe('totalMaterialCost$', () => {
    it('should be an observable of the total cost for all priced items using a rounded net price.', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.totalMaterialCosts$ = of(1065);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

      const emits = [];
      subject.totalMaterialCost$.subscribe(v => emits.push(v));

      expect(emits).toEqual([1065]);
    });
  });

  describe('dataSource$', () => {
    it('should have defined the datasource key as the id of the model', async () => {

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([]);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

      const emits = [];
      subject.dataSource$.subscribe(v => emits.push(v));

      expect(emits.map(d => d.key())).toEqual(['id']);
    });

    it('should have defined the datasource key as the id of the model', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([]);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

      const emits = [];
      subject.dataSource$.subscribe(v => emits.push(v));

      expect(emits.map(d => d.key())).toEqual(['id']);
    });

    it('should roll up priced items based on the fitting Id and size by default', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of(<any>[
        { id: '1', fittingId: 1, size: '1/2' },
        { id: '2', fittingId: 1, size: '1/2' },
        { id: '3', fittingId: 1, size: '3/4' }
      ]);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);

      const emits = [];
      subject.dataSource$.subscribe(v => emits.push(v));

      expect(emits.map(d => d._store._array[0].id)).toEqual(['1,2']);
      expect(emits.map(d => d._store._array[1].id)).toEqual(['3']);
    });

    it('should be an observable returning a data source with the current filter.', async () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.pricedItems$ = of([<PricedItem>{ id: 'priced item 1' }]);

      const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
      subject.currentFilter = ['a', '=', 'b'];

      const emits = [];
      subject.dataSource$.subscribe(v => emits.push(v));

      expect(emits.map(datasource => datasource.filter())).toEqual([['a', '=', 'b']]);
    });
  });

  describe('Summary saving', () => {
    it('should not save when the component first loads', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.saveSummary = jasmine.createSpy('saveSummary');
      summaryFacade.summary$ = <any>of({})

      expect(summaryFacade.saveSummary).not.toHaveBeenCalled();
    });

    it('should NOT save when summary$ emits after the component first loads (changed behavior)', () => {
      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.saveSummary = jasmine.createSpy('saveSummary');
      summaryFacade.summary$ = <any>of({ id: 'summary-1' }, { id: 'summary-1' })

      expect(summaryFacade.saveSummary).toHaveBeenCalledTimes(0);
    });

    it('should unsubscribe when the component is destroyed', async () => {
      // instantiate the component but don't render the component UI yet as we have a second subscription to summary$ which means that the subscription returned above gets replaced
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject = fixture.componentInstance;

      fixture.detectChanges();
      subject.ngOnDestroy();

      expect(subject.alive).toEqual(false);
    });

    it('should not complete grid state when the component is destroyed and the grid state observable is not defined', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject = fixture.componentInstance;

      const gridStateKeySpy = spyOn(subject.gridStateKey$, 'complete');

      fixture.detectChanges();
      subject.gridStateKey$ = undefined;
      subject.ngOnDestroy();

      expect(gridStateKeySpy).not.toHaveBeenCalled();
    });
  });

  describe('missing information warning', () => {
    it('should filter the grid to show only rows missing information when the show these items link is clicked', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent)
      fixture.detectChanges();
      const filterSpy = spyOn(fixture.componentInstance.dataGrid.instance, 'filter');

      const warningBox = fixture.debugElement.query(By.css('mep-missing-information-warning-box'));
      warningBox.nativeElement.dispatchEvent(new Event('showItemsClicked'));

      expect(filterSpy).toHaveBeenCalledWith([
        ['!', ['netPrice', '>', 0]],
        'or',
        ['!', ['laborHours', '>', 0]]
      ]);
      expect(fixture.componentInstance.currentFilter).toEqual([
        ['!', ['netPrice', '>', 0]],
        'or',
        ['!', ['laborHours', '>', 0]]
      ]);
    });

    it('should clear the filter when show all items link is clicked', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      fixture.detectChanges();
      const clearFilterSpy = spyOn(fixture.componentInstance.dataGrid.instance, 'clearFilter');

      const warningBox = fixture.debugElement.query(By.css('mep-missing-information-warning-box'));
      warningBox.nativeElement.dispatchEvent(new Event('showAllItemsClicked'));

      expect(clearFilterSpy).toHaveBeenCalled();
      expect(fixture.componentInstance.currentFilter).toBeNull();
    });
  });

  describe('clearFilter', () => {
    it('should set missingInformationFilterApplied to false', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject = fixture.componentInstance;
      subject.missingInformationFilterApplied = true;
      fixture.detectChanges();
      const clearFilterSpy = spyOn(fixture.componentInstance.dataGrid.instance, 'clearFilter');

      subject.clearFilter();

      expect(subject.missingInformationFilterApplied).toEqual(false);
    });
  });

  describe('showSendGroupPanel', () => {
    it('should start editing quote subject when group panel is shown and not sending quote', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject = fixture.componentInstance;
      subject.showSendQuote = false;
      fixture.detectChanges();
      const startEditSubjectSpy = spyOn(subject.sendQuoteComponent, 'startEditSubject');

      subject.showSendGroupPanel();

      expect(startEditSubjectSpy).toHaveBeenCalled();
    });

    it('should not start editing quote subject when group panel is shown and sending quote', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject = fixture.componentInstance;
      subject.showSendQuote = true;
      fixture.detectChanges();
      const startEditSubjectSpy = spyOn(subject.sendQuoteComponent, 'startEditSubject');

      subject.showSendGroupPanel();

      expect(startEditSubjectSpy).not.toHaveBeenCalled();
    });
  });

  describe('onSendQuotePanel', () => {
    it('should send the quote request', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject = fixture.componentInstance;
      fixture.detectChanges();
      const summaryFacade = TestBed.inject(SummaryFacade);
      const sendQuoteRequestSpy = spyOn(summaryFacade, 'sendQuoteRequest').and.callThrough();

      subject.onSendQuotePanel(<any>{});

      expect(sendQuoteRequestSpy).toHaveBeenCalled();
    });
  });

  describe('applyMissingInformationFilter', () => {
    it('should set missingInformationFilterApplied to true', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const subject = fixture.componentInstance;
      subject.missingInformationFilterApplied = true;
      fixture.detectChanges();
      const clearFilterSpy = spyOn(fixture.componentInstance.dataGrid.instance, 'filter');

      subject.applyMissingInformationFilter();

      expect(subject.missingInformationFilterApplied).toEqual(true);
    });
  });

  describe('apply Missing QuoteRequest Filter', () => {
    it('should filter the grid to show only rows that have a vendor quote', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent)
      fixture.detectChanges();

      fixture.componentInstance.pickedGroups$.next(['sendQuoteModelSubject']);
      const filterQuoteRequestSpy = spyOn(fixture.componentInstance, 'applyMissingQuoteRequestFilter').and.callThrough();
      const filterSpy = spyOn(fixture.componentInstance.dataGrid.instance, 'filter');
      fixture.componentInstance.applyMissingQuoteRequestFilter();
      expect(filterQuoteRequestSpy).toHaveBeenCalled();
      expect(filterSpy).toHaveBeenCalledWith([
        ['!', ['sendQuoteModelSubject', '=', null]]
      ]);
    });
  });

  describe('price update information box', () => {
    it('should request prices to be updated when the price update event is fired', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent)

      fixture.detectChanges();

      const summaryFacade = TestBed.inject(SummaryFacade);
      summaryFacade.applyPricingUpdate = jasmine.createSpy('applyPricingUpdate');
      const filterSpy = spyOn(fixture.componentInstance.dataGrid.instance, 'filter');
      const priceUpdateBox = fixture.debugElement.query(By.css('mep-price-update-information-box'));
      priceUpdateBox.nativeElement.dispatchEvent(new Event('updatePricesClicked'));

      expect(summaryFacade.applyPricingUpdate).toHaveBeenCalled();
    });
  });

  describe('grid state persistence', () => {
    it('gridStateKey$ should provide the grid state key', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.userId$ = of('user-id');

      const fixture = TestBed.createComponent(PricedItemsComponent);

      expect(fixture.componentInstance.gridStateKey$.value).toBe('priced-items-grid-user-state-user-id');
    });

    it('saveState should save to local storage', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.userId$ = of('user-id');

      const fixture = TestBed.createComponent(PricedItemsComponent);

      window.localStorage.setItem = jasmine.createSpy('setItem');
      fixture.componentInstance.saveState(<any>{ otherState: 'other' });

      expect(window.localStorage.setItem).toHaveBeenCalledWith('priced-items-grid-user-state-user-id', JSON.stringify({ otherState: 'other' }));
    });

    it('saveState should exclude selectedRowKeys', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.userId$ = of('user-id');

      const fixture = TestBed.createComponent(PricedItemsComponent);

      window.localStorage.setItem = jasmine.createSpy('setItem');
      fixture.componentInstance.saveState(<any>{ otherState: 'other', selectedRowKeys: ['a', 'b'] });

      expect(window.localStorage.setItem).toHaveBeenCalledWith('priced-items-grid-user-state-user-id', JSON.stringify({ otherState: 'other' }));
    });

    it('saveState should exclude searchText', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.userId$ = of('user-id');

      const fixture = TestBed.createComponent(PricedItemsComponent);

      window.localStorage.setItem = jasmine.createSpy('setItem');
      fixture.componentInstance.saveState(<any>{ otherState: 'other', searchText: 'xyz' });

      expect(window.localStorage.setItem).toHaveBeenCalledWith('priced-items-grid-user-state-user-id', JSON.stringify({ otherState: 'other' }));
    });

    it('loadState should return undefined if state is invalid', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.userId$ = of('user-id');

      const fixture = TestBed.createComponent(PricedItemsComponent);

      window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue('not valid JSON');
      fixture.componentInstance.loadState();

      expect(fixture.componentInstance.loadState()).toBeUndefined();
    });

    it('loadState should return null if pricePer colummn isnt in state', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.userId$ = of('user-id');

      const fixture = TestBed.createComponent(PricedItemsComponent);

      const returnedState = `{
        "otherState": "other",
        "columns": [
          {
            "name": "otherColumn"
          }
        ]
      }`

      window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(returnedState);
      fixture.componentInstance.loadState();

      expect(fixture.componentInstance.loadState()).toEqual(null);
    });

    it('loadState should return parsed object from state if pricePer colummn already exists in state', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.userId$ = of('user-id');

      const fixture = TestBed.createComponent(PricedItemsComponent);

      const returnedState = `{
        "otherState": "other",
        "columns": [
          {
            "name": "pricePer"
          }
        ]
      }`

      window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(returnedState);
      fixture.componentInstance.loadState();

      expect(fixture.componentInstance.loadState()).toEqual({
        otherState: "other",
        columns: [
          {
            name: "pricePer"
          }
        ]
      });
    });

    it('loadState should return call getItem with the correct key', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.userId$ = of('user-id');

      const fixture = TestBed.createComponent(PricedItemsComponent);

      window.localStorage.getItem = jasmine.createSpy('getItem');
      fixture.componentInstance.loadState();

      expect(window.localStorage.getItem).toHaveBeenCalledWith('priced-items-grid-user-state-user-id');
    });

    describe('sortForItemTypeGrouping', () => {
      it('should NOT provide an order index if the column is not itemType', () => {

        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        const options = { name: 'otherColumn', totalValue: undefined };
        subject.sortForItemTypeGrouping(options);
        expect(options.totalValue).toBeUndefined();
      });

      it('should initialize order index if summaryProcess = start', () => {

        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        const options = { name: 'itemTypeSummary', totalValue: undefined, summaryProcess: 'start' };
        subject.sortForItemTypeGrouping(options);
        expect(options.totalValue).toEqual(-1);
      });

      it('should map the order index if summaryProcess = calculate', () => {
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        const options = { name: 'itemTypeSummary', value: { itemType: 'Pipe' }, totalValue: undefined, summaryProcess: 'calculate' };
        const service: PricedItemsOrderService = TestBed.inject(PricedItemsOrderService);
        spyOn(service, 'getItemTypeIndex').and.returnValue(0);
        subject.sortForItemTypeGrouping(options);
        expect(options.totalValue).toEqual(0);
      });

      it('should map the order index if summaryProcess = calculate', () => {
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        const options = { name: 'itemTypeSummary', value: { itemType: 'Pipe' }, totalValue: undefined, summaryProcess: 'calculate' };
        const service: PricedItemsOrderService = TestBed.inject(PricedItemsOrderService);
        spyOn(service, 'getItemTypeIndex').and.returnValue(0);
        subject.sortForItemTypeGrouping(options);
        expect(options.totalValue).toEqual(0);
      });
    });

    describe('exportToExcel', () => {
      it('should call exportToExcel on the data grid with the selection only flag set to true if there are selected items.', () => {
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        subject.dataGrid = <any>{ instance: { exportToExcel: jasmine.createSpy('exportToExcel') } };
        spyOnProperty(subject, 'selectedPricedItems$').and.returnValue(of(['item-1']));

        subject.exportToExcel();

        expect(subject.dataGrid.instance.exportToExcel).toHaveBeenCalledWith(true);
      });

      it('should call exportToExcel on the data grid with the selection only flag set to false if there are NO selected items.', () => {
        const subject: PricedItemsComponent = TestBed.inject(PricedItemsComponent);
        subject.dataGrid = <any>{ instance: { exportToExcel: jasmine.createSpy('exportToExcel') } };
        spyOnProperty(subject, 'selectedPricedItems$').and.returnValue(of([]));

        subject.exportToExcel();

        expect(subject.dataGrid.instance.exportToExcel).toHaveBeenCalledWith(false);
      });
    });
  });

  describe('pickedGroups$', () => {
    it('should clear any current grouping when it emits', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      fixture.detectChanges();
      fixture.componentInstance.dataGrid.instance.clearGrouping = jasmine.createSpy('clearGrouping');

      fixture.componentInstance.pickedGroups$.next(['someColumn']);

      expect(fixture.componentInstance.dataGrid.instance.clearGrouping).toHaveBeenCalled();
    });

    it('should apply specified groups in order', async () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const columnOptionsSpy = jasmine.createSpy('columnOption');
      fixture.detectChanges();
      fixture.componentInstance.dataGrid.instance.columnOption = columnOptionsSpy;
      fixture.componentInstance.pickedGroups$.next(['firstColumn', 'secondColumn']);

      expect(columnOptionsSpy.calls.argsFor(0)).toEqual(['firstColumn', 'groupIndex', 0]);
      expect(columnOptionsSpy.calls.argsFor(1)).toEqual(['secondColumn', 'groupIndex', 1]);
    });
  });

  it('should get the currency$ from EstimatesFacade and set the belonging currencySymbol', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const expectedCurrency = Currency.GBP;
    const expectedCurrencySymbol = '£';
    jasmine.createSpy('getCurrencySymbol').and.returnValue(expectedCurrencySymbol);

    stateService.currency$ = of(expectedCurrency);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    //verify currency value from facade
    expect(component.currency$).toBeDefined();
    const emits = [];
    component.currency$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(expectedCurrency).toEqual(emits[0]);

    //verify currency symbol value
    expect(component.currencySymbol$).toBeDefined();
    const emitsSymbol = [];
    component.currencySymbol$.subscribe(data => {
      emitsSymbol.push(data);
    });

    expect(emitsSymbol.length).toBe(1);
    expect(expectedCurrencySymbol).toEqual(emitsSymbol[0]);
  });

  it('should set the countryCode for US', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isUKLicense$ = of(false);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.countryCode).toEqual("en-US");
  });

  it('should set the countryCode for UK', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isUKLicense$ = of(true);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.countryCode).toEqual("en-GB");
  });

  describe('applyPricingUpdate', () => {
    it('should call stateService.applyPriceUpdateForLuckinsItems() when there is a UK/CH license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      const spyOnApplyPriceUpdate = spyOn(stateService, 'applyPriceUpdateForLuckinsItems');

      const fixture = TestBed.createComponent(PricedItemsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.applyPricingUpdate();

      expect(spyOnApplyPriceUpdate).toHaveBeenCalled();
    });

    it('should call summaryFacade.applyPricingUpdate when there is a US license', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(false);

      const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
      const spyOnApplyPricingUpdate = spyOn(summaryFacade, 'applyPricingUpdate');

      const fixture = TestBed.createComponent(PricedItemsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.applyPricingUpdate();

      expect(spyOnApplyPricingUpdate).toHaveBeenCalled();
    });
  });

  it('should call luckinsCancelCheckForPriceUpdate on ngOnDestroy when there is a UK/CH license', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);
    const spyOnCancelCheckForPriceUpdate = spyOn(stateService, 'luckinsCancelCheckForPriceUpdate');

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnDestroy();

    expect(spyOnCancelCheckForPriceUpdate).toHaveBeenCalled();
  });

  it('should call luckinsCheckForPriceUpdate when there is a UK/CH license, summary is loaded and isLuckinsPriceUpdateUndefined is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const spyOnCheckForPriceUpdate = spyOn(stateService, 'luckinsCheckForPriceUpdate');
    stateService.isEUContent$ = of(true);
    stateService.isLuckinsPriceUpdateUndefined$ = of(true);

    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summary$ = of(<any>{ pricedItems: [<any>{ fittingId: '1234', price: 12 }] });

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnInit();

    expect(spyOnCheckForPriceUpdate).toHaveBeenCalled();
  });

  it('should not call luckinsCheckForPriceUpdate when there is a UK/CH license, summary is loaded and isLuckinsPriceUpdateUndefined is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const spyOnCheckForPriceUpdate = spyOn(stateService, 'luckinsCheckForPriceUpdate');
    stateService.isEUContent$ = of(true);
    stateService.isLuckinsPriceUpdateUndefined$ = of(false);

    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summary$ = of(<any>{ pricedItems: [<any>{ fittingId: '1234', price: 12 }] });

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnInit();

    expect(spyOnCheckForPriceUpdate).not.toHaveBeenCalled();
  });

  it('should not call luckinsCheckForPriceUpdate when there is a UK/CH license, summary is not loaded and isLuckinsPriceUpdateUndefined is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const spyOnCheckForPriceUpdate = spyOn(stateService, 'luckinsCheckForPriceUpdate');
    stateService.isEUContent$ = of(true);
    stateService.isLuckinsPriceUpdateUndefined$ = of(true);

    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
    summaryFacade.summary$ = of();

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnInit();

    expect(spyOnCheckForPriceUpdate).not.toHaveBeenCalled();
  });

  it('should save and refresh summary when there is a UK/CH license and isLuckinsPriceUpdateSuccess$ is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);
    stateService.isLuckinsPriceUpdateSuccess$ = of(true);

    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
    const spyOnSaveAndRefreshSummary = spyOn(summaryFacade, 'saveAndRefreshPage');

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnInit();

    expect(spyOnSaveAndRefreshSummary).toHaveBeenCalled();
  });

  it('should not save and refresh summary when there is a UK/CH license and isLuckinsPriceUpdateSuccess$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);
    stateService.isLuckinsPriceUpdateSuccess$ = of(false);

    const summaryFacade: SummaryFacade = TestBed.inject(SummaryFacade);
    const spyOnSaveAndRefreshSummary = spyOn(summaryFacade, 'saveAndRefreshPage');

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.ngOnInit();

    expect(spyOnSaveAndRefreshSummary).not.toHaveBeenCalled();
  });

  it('should remove "material" option from groupPickerOptions when there is a UK/CH license', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const materialInfo = { "dataField": "material" };

    expect(component.groupPickerOptions).not.toContain(jasmine.objectContaining(materialInfo));
  });

  it('should keep "material" option in the groupPickerOptions when there is no UK/CH license', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(false);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const materialInfo = { "dataField": "material" };

    expect(component.groupPickerOptions).toContain(jasmine.objectContaining(materialInfo));
  });

  it('should translate the group picker options on init', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component: PricedItemsComponent = fixture.componentInstance;

    component.ngOnInit();

    expect(translationSpy).toHaveBeenCalledTimes(component.groupPickerOptions.length);
  });

  it('should hide "itemType" option from groupPickerOptions when there is a CH license', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isCHLicense$ = of(true);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const itemTypeInfo = { "dataField": "itemType" };

    expect(component.groupPickerOptions).not.toContain(jasmine.objectContaining(itemTypeInfo));
  });

  it('should hide "itemType" column when CH license is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isCHLicense$ = of(true);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const itemTypeColumnVisible = fixture.debugElement.query(By.css('.item-type')).attributes['ng-reflect-visible'];

    expect(itemTypeColumnVisible).toEqual('false');
  });

  it('should not hide "itemType" column when CH license is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isCHLicense$ = of(false);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const itemTypeColumnVisible = fixture.debugElement.query(By.css('.item-type')).attributes['ng-reflect-visible'];

    expect(itemTypeColumnVisible).toEqual('true');
  });

  it('should hide "size" column when CH license is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isCHLicense$ = of(true);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const sizeColumnVisible = fixture.debugElement.query(By.css('.size')).attributes['ng-reflect-visible'];

    expect(sizeColumnVisible).toEqual('false');
  });

  it('should not hide "size" column when CH license is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isCHLicense$ = of(false);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const sizeColumnVisible = fixture.debugElement.query(By.css('.size')).attributes['ng-reflect-visible'];

    expect(sizeColumnVisible).toEqual('true');
  });

  it('should remove "System" option from groupPickerOptions when hideSystems$ is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.hideSystems$ = of(true);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const systemInfo = { "dataField": "system" };

    expect(component.groupPickerOptions).not.toContain(jasmine.objectContaining(systemInfo));
  });

  it('should keep "System" option in the groupPickerOptions when hideSystems$ is false', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.hideSystems$ = of(false);

    const fixture = TestBed.createComponent(PricedItemsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const systemInfo = { "dataField": "system" };

    expect(component.groupPickerOptions).toContain(jasmine.objectContaining(systemInfo));
  });

  describe('formatPricePerUnit()', () => {
    it('should return a formatted decimal if numeric', () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const component = fixture.componentInstance;
      const fakeData = { value: "1000" };

      const result = component.formatPricePerUnit(fakeData);

      expect(result).toEqual("1,000");
    });

    it('should return the input value if non-numeric', () => {
      const fixture = TestBed.createComponent(PricedItemsComponent);
      const component = fixture.componentInstance;
      const fakeData = { value: "Lorem ipsum" };

      const result = component.formatPricePerUnit(fakeData);

      expect(result).toEqual("Lorem ipsum");
    });
  });
});
