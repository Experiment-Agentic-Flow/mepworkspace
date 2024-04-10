import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import {
  StateService,
  SummaryFacade,
  ProcurementService,
  EstimateLineItemSummaryService,
  ManufacturerPriceUpdateStatus,
  ManufacturerPriceUpdateFacade,
  ManufacturerPriceUpdateService,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY, Observable, of } from 'rxjs';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryComponent } from './summary.component';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { DxFileUploaderComponent, DxFileUploaderModule } from 'devextreme-angular';
import { Guid } from 'guid-typescript';

describe('SummaryComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(StateService, {
      selectedEstimate$: EMPTY,
    });

    const licenseFacadeStub = MockService(LicenseFacade, {
      featureProcurement$: EMPTY,
      featureDevTopazDiscoveryNAMech$: EMPTY,
      featureTruEstDevTopazPriceUpdateMock$: of(false),
    });

    const summaryFacadeStub = MockService(SummaryFacade, {
      loadSummaryNotifications() {},
    });

    const manufacturerPriceUpdateFacadeStub = MockService(ManufacturerPriceUpdateFacade, {
      pricingUpdateStatus$: of({ progress: 0, progressText: '' }),
      manufacturerPricingUpdate() {},
    });

    const dialogServiceStub: MepDialogService = <any>{
      deleteConfirmation() {},
      quitCreatingConfirmation() {},
      open() {},
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate(key) {
        return key;
      },
    };

    const procurementServiceStub: ProcurementService = <any>{ publishItemsForContentProcurement() {} };
    const toastServiceStub = MockService(MepToastService);
    const manufacturerPriceUpdateService = MockService(ManufacturerPriceUpdateService, {
      updateManufacturerPrices(manufacturerPrices) {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      declarations: [SummaryComponent, MockComponent(SummaryGridComponent), MockComponent(MepToolbarComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProcurementService, useFactory: () => procurementServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: ManufacturerPriceUpdateFacade, useFactory: () => manufacturerPriceUpdateFacadeStub },
        { provide: ManufacturerPriceUpdateService, useFactory: () => manufacturerPriceUpdateService },
      ],
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule, MockModule(DxFileUploaderModule)],
    }).compileComponents();
  }));

  it('should display the summary grid component', () => {
    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();

    const summaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent));
    expect(summaryGrid).toBeTruthy();
  });

  describe('onGridEmptyStatusCheck', () => {
    it('should set isGridEmpty$ to true if event is true', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      component.isGridEmpty$.next(false);
      fixture.detectChanges();

      component.onGridEmptyStatusCheck(true);

      expect(component.isGridEmpty$.value).toEqual(true);
    });

    it('should set isGridEmpty$ to false if event is false', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      component.isGridEmpty$.next(true);
      fixture.detectChanges();

      component.onGridEmptyStatusCheck(false);

      expect(component.isGridEmpty$.value).toEqual(false);
    });
  });

  it('should set toolbar items', () => {
    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(component.toolbarItems.length).toBe(3);
    expect(component.toolbarItems[0]).toEqual(
      jasmine.objectContaining({
        iconOnly: false,
        template: 'customAction',
        text: 'summaryFeature.sendBomText',
        templateCssClass: 'theme-button-secondary btn-sm',
      })
    );
    expect(component.toolbarItems[1]).toEqual(
      jasmine.objectContaining({
        iconOnly: false,
        template: 'customAction',
        text: 'summaryFeature.updatePricesText',
        templateCssClass: 'theme-button-secondary btn-sm ticons ticons-autorenew',
      })
    );
    component.toolbarItems[1].tooltipText$.subscribe((text) =>
      expect(text).toEqual('summaryFeature.updatePricesTooltip')
    );
    expect(component.toolbarItems[2]).toEqual(
      jasmine.objectContaining({
        id: 'uploadManufacturerPricesButton',
        tooltipText: 'Upload Manufacturer Updated prices file',
        templateCssClass: 'ticons ticons-file_upload',
        iconOnly: true,
      })
    );
  });

  [true, false].forEach((acceptMockUpdatePrices) => {
    it(`should ${acceptMockUpdatePrices ? 'show' : 'hide'} upload manufacturer prices button`, () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of({ region: 'US', industry: 'Electrical', id: 'id-1', name: 'name-1' } as any);

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureProcurement$ = of(true);
      licenseFacade.featureDevTopazDiscoveryNAMech$ = of(true);
      licenseFacade.featureTruEstDevTopazPriceUpdate$ = of(true);
      licenseFacade.featureTruEstDevTopazPriceUpdateMock$ = of(acceptMockUpdatePrices);
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      let emit: boolean;
      component.toolbarItems[2].hideItem$.subscribe((hidden) => (emit = hidden));

      expect(emit).toEqual(!acceptMockUpdatePrices);
    });
  });

  describe('send bom button', () => {
    it('should handle item click', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const sendToProcurementToolbarItem = fixture.componentInstance.toolbarItems.find(
        (i) => i.id === 'sendBomButtonToolbarItem'
      );

      fixture.componentInstance.onSendToBomButtonClicked = jasmine.createSpy('onSendToBomButtonClicked');
      sendToProcurementToolbarItem.itemClicked({});
      fixture.detectChanges();
      expect(fixture.componentInstance.onSendToBomButtonClicked).toHaveBeenCalled();
    });

    [
      { region: 'UK', industry: 'Electrical', cxProcurementStatus: true, expected: true },
      { region: 'US', industry: 'Mechanical', cxProcurementStatus: true, expected: true },
      { region: 'US', industry: 'Electrical', cxProcurementStatus: false, expected: true },
      { region: 'US', industry: 'Electrical', cxProcurementStatus: true, expected: false },
      { region: 'CA', industry: 'Mechanical', cxProcurementStatus: true, expected: true },
      { region: 'CA', industry: 'Electrical', cxProcurementStatus: false, expected: true },
      { region: 'CA', industry: 'Electrical', cxProcurementStatus: true, expected: false },
    ].forEach((testCase) => {
      it('should set sendBomHidden$ based on selected estimate region, industry and access to cx procurement feature', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        const stateService = TestBed.inject(StateService);
        const selectedEstimate = {
          region: testCase.region,
          industry: testCase.industry,
        } as any;
        stateService.selectedEstimate$ = of(selectedEstimate);
        licenseFacade.featureProcurement$ = of(testCase.cxProcurementStatus);
        licenseFacade.featureDevTopazDiscoveryNAMech$ = of(true);
        licenseFacade.featureTruEstDevTopazPriceUpdate$ = of(true);

        const fixture = TestBed.createComponent(SummaryComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.sendBomHidden$.value).toEqual(testCase.expected);
      });
    });
  });

  describe('update prices button', () => {
    [
      { disabled: true, tooltipText: 'summaryFeature.updatePricesTooltip' },
      { disabled: false, tooltipText: 'summaryFeature.updatePricesText' },
    ].forEach((input) => {
      it('should set tooltipText based on button state ${enabled}', () => {
        const fixture = TestBed.createComponent(SummaryComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;
        component.isGridEmpty$.next(input.disabled);

        expect(component.toolbarItems.length).toBe(3);
        component.toolbarItems[1].tooltipText$.subscribe((text) => expect(text).toEqual(input.tooltipText));
      });
    });

    it('should handle item click', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const updatePricesButtonToolbarItem = fixture.componentInstance.toolbarItems.find(
        (i) => i.id === 'updatePricesButtonToolbarItem'
      );

      fixture.componentInstance.onUpdatePricesButtonClicked = jasmine.createSpy('onUpdatePricesButtonClicked');
      updatePricesButtonToolbarItem.itemClicked({});
      fixture.detectChanges();
      expect(fixture.componentInstance.onUpdatePricesButtonClicked).toHaveBeenCalled();
    });

    it('should start manufacturerPricingUpdate', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      const startPricingUpdateSpy = spyOn(manufacturerPriceUpdateFacade, 'manufacturerPricingUpdate');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      fixture.componentInstance.onUpdatePricesButtonClicked();

      expect(startPricingUpdateSpy).toHaveBeenCalledTimes(1);
    });

    it('should close progress dialog after progress is 100% and display a success toast message', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      manufacturerPriceUpdateFacade.pricingUpdateStatus$ = of({
        progress: 100,
        progressText: ManufacturerPriceUpdateStatus.PricingUpdateCompleted,
      });

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.componentInstance.progressDialogRef = { close: jasmine.createSpy('close') } as any;
      fixture.detectChanges();

      expect(fixture.componentInstance.progressDialogRef.close).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith(
        `summaryFeature.${ManufacturerPriceUpdateStatus.PricingUpdateCompleted}`
      );
    });

    it('should close progress dialog when pricing updated failed and display an error toast message', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      manufacturerPriceUpdateFacade.pricingUpdateStatus$ = of({
        progress: 70,
        progressText: ManufacturerPriceUpdateStatus.PricingUpdateFailed,
      });

      const toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.componentInstance.progressDialogRef = { close: jasmine.createSpy('close') } as any;
      fixture.detectChanges();

      expect(fixture.componentInstance.progressDialogRef.close).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(
        `summaryFeature.${ManufacturerPriceUpdateStatus.PricingUpdateFailed}`
      );
    });
  });

  describe('hide update prices button', () => {
    [
      {
        region: 'US',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'US',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'CA',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'CA',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'US',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'US',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: true,
      },
      {
        region: 'CA',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'CA',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: true,
      },
      {
        region: 'UK',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'UK',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'UK',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'UK',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: false,
      },
      {
        region: 'UK',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: true,
      },
      {
        region: 'UK',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: true,
      },
      {
        region: 'US',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: true,
      },
      {
        region: 'US',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: true,
      },
      {
        region: 'CA',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: true,
        expected: true,
      },
      {
        region: 'CA',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: false,
        devTopazDiscoveryPriceUpdate: true,
        expected: true,
      },
      {
        region: 'UK',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
      {
        region: 'US',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
      {
        region: 'CA',
        industry: 'Electrical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
      {
        region: 'UK',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
      {
        region: 'US',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
      {
        region: 'CA',
        industry: 'Mechanical',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
      {
        region: 'UK',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
      {
        region: 'US',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
      {
        region: 'CA',
        industry: 'HVAC',
        featureDevTopazDiscoveryNAMech: true,
        devTopazDiscoveryPriceUpdate: false,
        expected: true,
      },
    ].forEach((testCase) => {
      it('should set updatePricesHidden$ based on selected estimate region, industry and access to DevTopazDiscoveryNAMech feature', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        const stateService = TestBed.inject(StateService);
        const selectedEstimate = {
          region: testCase.region,
          industry: testCase.industry,
        } as any;
        stateService.selectedEstimate$ = of(selectedEstimate);
        licenseFacade.featureProcurement$ = of(true);
        licenseFacade.featureDevTopazDiscoveryNAMech$ = of(testCase.featureDevTopazDiscoveryNAMech);
        licenseFacade.featureTruEstDevTopazPriceUpdate$ = of(testCase.devTopazDiscoveryPriceUpdate);

        const fixture = TestBed.createComponent(SummaryComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.updatePricesHidden$.value).toEqual(testCase.expected);
      });
    });
  });

  describe('Quote Changes Deactivate Guard', () => {
    describe('canDeactivate', () => {
      it('should return true if cannotDeactivate flag is false', () => {
        const fixture = TestBed.createComponent(SummaryComponent);
        const component = fixture.componentInstance;

        component.onQuoteContactFormChanged(false);
        fixture.detectChanges();

        const result = component.canDeactivate();

        expect(result).toEqual(true);
      });

      it('should return true if cannotDeactivate flag is true and discard changes confirmation button is pressed', () => {
        const fixture = TestBed.createComponent(SummaryComponent);
        const dialogService = TestBed.inject(MepDialogService);
        const confirmSpy = spyOn(dialogService, 'quitCreatingConfirmation').and.returnValue({
          afterClosed$: of(true),
        });
        const component = fixture.componentInstance;

        component.onQuoteContactFormChanged(true);
        fixture.detectChanges();

        const result$ = component.canDeactivate() as Observable<boolean>;

        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeTruthy();
        });
      });

      it('should return false if cannotDeactivate flag is true and cancel changes confirmation button is pressed', () => {
        const fixture = TestBed.createComponent(SummaryComponent);
        const dialogService = TestBed.inject(MepDialogService);
        const component = fixture.componentInstance;
        component.onQuoteContactFormChanged(true);

        const confirmSpy = spyOn(dialogService, 'quitCreatingConfirmation').and.returnValue({
          afterClosed$: of(false),
        });

        const result$ = component.canDeactivate() as Observable<boolean>;
        fixture.detectChanges();

        expect(confirmSpy).toHaveBeenCalled();
        result$.subscribe((result) => {
          fixture.detectChanges();
          expect(result).toBeFalsy();
        });
      });
    });
  });

  describe('breadcrumbs', () => {
    it('summary-container should have hasBreadcrumbs class', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const container = fixture.debugElement.query(By.css('.hasBreadcrumbs')).nativeElement as HTMLDivElement;

      expect(container).toBeDefined();
    });
  });

  describe('notifications', () => {
    it('should load summary notifications on load', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      expect(loadNotificationsSpy).toHaveBeenCalledTimes(1);
    });

    const lineItemsProps = ['netPrice', 'labor', 'discountMultiplier'] as Array<keyof EstimateLineItem>;
    lineItemsProps.forEach((lineItemProp) => {
      it(`should reload notifications when the ${lineItemProp} value changes from or to 0`, () => {
        const summaryFacade = TestBed.inject(SummaryFacade);
        const fixture = TestBed.createComponent(SummaryComponent);
        fixture.detectChanges();

        const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

        const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
          .componentInstance as SummaryGridComponent;
        mockSummaryGrid.emptyValueChanged.emit(lineItemProp);

        expect(loadNotificationsSpy).toHaveBeenCalledTimes(1);
      });
    });

    it('should NOT reload notifications for properties that have no impact on notifications', () => {
      const summaryFacade = TestBed.inject(SummaryFacade);
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const loadNotificationsSpy = spyOn(summaryFacade, 'loadSummaryNotifications');

      const mockSummaryGrid = fixture.debugElement.query(By.directive(SummaryGridComponent))
        .componentInstance as SummaryGridComponent;
      mockSummaryGrid.emptyValueChanged.emit('priceTotal');

      expect(loadNotificationsSpy).not.toHaveBeenCalled();
    });
  });

  describe('upload manufacturer prices dialog configuration', () => {
    let fileUploader: DxFileUploaderComponent;

    beforeEach(() => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      fileUploader = fixture.debugElement
        .query(By.directive(DxFileUploaderComponent))
        .injector.get(DxFileUploaderComponent);
      fileUploader.instance = { reset: () => {} } as any;
    });

    it('should set button to trigger manufacturer prices upload', () => {
      expect(fileUploader.dialogTrigger).toEqual('#uploadManufacturerPricesButton');
    });

    it('should not allow multiple manufacturer prices upload', () => {
      expect(fileUploader.multiple).toBeFalsy();
    });

    it('should allow manufacturer prices upload in json format only', () => {
      expect(fileUploader.allowedFileExtensions).toEqual(['.json']);
      expect(fileUploader.accept).toEqual('.json');
    });
  });

  describe('Create Manufacturer Price Update Connection', () => {
    it('should create manufacturer price update connection when page is loading', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      spyOn(manufacturerPriceUpdateFacade, 'createManufacturerPriceUpdateConnection');
      Guid.create = jasmine.createSpy('create').and.returnValue('manufacturerPriceUpdateId');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      expect(manufacturerPriceUpdateFacade.createManufacturerPriceUpdateConnection).toHaveBeenCalledWith('manufacturerPriceUpdateId');
    });
  });

  describe('Disconnect Manufacturer Price Update', () => {
    it('should disconnect manufacturer price update when page is destroyed', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      spyOn(manufacturerPriceUpdateFacade, 'disconnectManufacturerPriceUpdate');
      Guid.create = jasmine.createSpy('create').and.returnValue('manufacturerPriceUpdateId');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      fixture.destroy();

      expect(manufacturerPriceUpdateFacade.disconnectManufacturerPriceUpdate).toHaveBeenCalledWith('manufacturerPriceUpdateId');
    });
  });

  /*
    Async/promise function not letting allow move next line synchronously eventhough tried fakeAsync/waitForAsync
     These test cases are commented out for now
     Will be uncommented once we find a way to test async/promise function
  */
  // describe('Upload Manufacturer Prices', () => {
  //   it('should show success toast message when manufacturer prices are uploaded successfully', waitForAsync(() => {
  //     const manufacturerPrices = [{ itemId: '1', unitPrice: 100 }];
  //     const toastService = TestBed.inject(MepToastService);
  //     spyOn(toastService, 'success');
  //     const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
  //     spyOn(estimateLineItemSummaryService, 'updateManufacturerPrices').and.returnValue(of(true));
  //     const fixture = TestBed.createComponent(SummaryComponent);
  //     fixture.detectChanges();

  //     const fileUploader = fixture.debugElement
  //       .query(By.directive(DxFileUploaderComponent))
  //       .injector.get(DxFileUploaderComponent);
  //     fileUploader.instance = { reset: () => {} } as any;
  //     const valueChangedEvent = {
  //       value: [new File([JSON.stringify(manufacturerPrices)], "filename", { type: 'application/json' })],
  //     } as ValueChangedEvent;

  //     fileUploader.onValueChanged.emit(valueChangedEvent);

  //     expect(toastService.success).toHaveBeenCalledWith('Manufacturer prices uploaded successfully');
  //   }));

  //   it('should show error toast message when manufacturer prices upload failed', waitForAsync(() => {
  //     const manufacturerPrices = [{ itemId: '1', unitPrice: 100 }];
  //     const toastService = TestBed.inject(MepToastService);
  //     spyOn(toastService, 'error');
  //     const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
  //     spyOn(estimateLineItemSummaryService, 'updateManufacturerPrices').and.returnValue(throwError(() => new Error('error')));
  //     const fixture = TestBed.createComponent(SummaryComponent);
  //     fixture.detectChanges();

  //     const fileUploader = fixture.debugElement
  //       .query(By.directive(DxFileUploaderComponent))
  //       .injector.get(DxFileUploaderComponent);
  //     fileUploader.instance = { reset: () => {} } as any;
  //     const valueChangedEvent = {
  //       value: [new File([JSON.stringify(manufacturerPrices)], "filename", { type: 'application/json' })],
  //     } as ValueChangedEvent;

  //     fileUploader.onValueChanged.emit(valueChangedEvent);

  //     expect(toastService.error).toHaveBeenCalledWith('Manufacturer prices upload failed');
  //   }));
  // });
});
