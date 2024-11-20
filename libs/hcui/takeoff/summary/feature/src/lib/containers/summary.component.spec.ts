import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import {
  BomTransferService,
  ManufacturerPriceUpdateFacade,
  ManufacturerPriceUpdateService,
  ManufacturerPriceUpdateStatus,
  ProcurementService,
  StateService,
  SummaryFacade,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxFileUploaderComponent, DxFileUploaderModule } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryComponent } from './summary.component';
import { ESTIMATE_BOM_TRANSFER_BASE_URI } from '@hcworkspace/hcui/takeoff/summary/tokens';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { signal } from '@angular/core';

describe('SummaryComponent', () => {
  beforeEach(async () => {
    jest.resetAllMocks();
    const stateServiceStub = MockService(StateService, {
      selectedEstimate$: EMPTY,
    });

    const projectFacadeStub = MockService(ProjectsFacade, {
      selectedProject$: EMPTY,
    });

    const featureFlagsApiStub = MockService(FeatureFlagsApi, {
      featureTruEstDevTopazPriceUpdateMock$: of(false),
      featureCalculationsStateMachine$: of(false),
      getFlagStatus: () => signal(false),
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

    const bomTransferUri = 'https://dev-bomTransferDummy';
    const bomTransferServiceStub: BomTransferService = <any>{ createBom() {} };

    const procurementServiceStub: ProcurementService = <any>{ publishItemsForContentProcurement() {} };
    const toastServiceStub = MockService(MepToastService);
    const manufacturerPriceUpdateService = MockService(ManufacturerPriceUpdateService, {
      updateManufacturerPrices(manufacturerPrices) {
        return EMPTY;
      },
    });

    await TestBed.configureTestingModule({
      declarations: [SummaryComponent, MockComponent(SummaryGridComponent), MockComponent(MepToolbarComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProcurementService, useFactory: () => procurementServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: ManufacturerPriceUpdateFacade, useFactory: () => manufacturerPriceUpdateFacadeStub },
        { provide: ManufacturerPriceUpdateService, useFactory: () => manufacturerPriceUpdateService },
        { provide: ESTIMATE_BOM_TRANSFER_BASE_URI, useFactory: () => bomTransferUri },
        { provide: BomTransferService, useFactory: () => bomTransferServiceStub },
        { provide: ProjectsFacade, useFactory: () => projectFacadeStub },
      ],
      imports: [RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule, MockModule(DxFileUploaderModule)],
    }).compileComponents();
  });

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

    expect(component.toolbarItems.length).toBe(4);

    expect(component.toolbarItems[0]).toEqual(
      expect.objectContaining({
        iconOnly: false,
        template: 'customAction',
        text: 'summaryFeature.sendBomText',
        templateCssClass: 'theme-button-secondary btn-sm',
      })
    );
    expect(component.toolbarItems[1]).toEqual(
      expect.objectContaining({
        iconOnly: false,
        template: 'customAction',
        text: 'summaryFeature.sendBomText',
        templateCssClass: 'theme-button-secondary btn-sm',
      })
    );
    expect(component.toolbarItems[2]).toEqual(
      expect.objectContaining({
        iconOnly: false,
        template: 'customAction',
        text: 'summaryFeature.updatePricesText',
        templateCssClass: 'theme-button-secondary btn-sm ticons ticons-autorenew',
      })
    );
    component.toolbarItems[2].tooltipText$.subscribe((text) =>
      expect(text).toEqual('summaryFeature.updatePricesTooltip')
    );
    expect(component.toolbarItems[3]).toEqual(
      expect.objectContaining({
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

      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      featureFlagsApi.featureTruEstDevTopazPriceUpdateMock$ = of(acceptMockUpdatePrices);
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      let emit: boolean;
      component.toolbarItems[3].hideItem$.subscribe((hidden) => (emit = hidden));

      expect(emit).toEqual(!acceptMockUpdatePrices);
    });
  });

  describe('send bom button SX 2.0', () => {
    [
      { disabled: true, tooltipText: 'summaryFeature.sendBomTooltip' },
      { disabled: false, tooltipText: 'summaryFeature.sendBomText' },
    ].forEach((input) => {
      it('should set tooltipText based on button state ${enabled}', () => {
        const fixture = TestBed.createComponent(SummaryComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;
        component.isGridEmpty$.next(input.disabled);

        expect(component.toolbarItems.length).toBe(4);
        component.toolbarItems[1].tooltipText$.subscribe((text) => expect(text).toEqual(input.tooltipText));
      });
    });

    it('should handle item click', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const sendToProcurementToolbarItem = fixture.componentInstance.toolbarItems.find(
        (i) => i.id === 'sendBomSX20ButtonToolbarItem'
      );

      fixture.componentInstance.onSendToSX20BomButtonClicked = jest.fn();
      sendToProcurementToolbarItem.itemClicked({});
      fixture.detectChanges();
      expect(fixture.componentInstance.onSendToSX20BomButtonClicked).toHaveBeenCalled();
    });

    [
      { region: 'UK', industry: 'Electrical', cxProcurementStatus: true, sx10Enabled: false , expected: true },
      { region: 'US', industry: 'Mechanical', cxProcurementStatus: true, sx10Enabled: false, expected: true },
      { region: 'US', industry: 'Electrical', cxProcurementStatus: false, sx10Enabled: false, expected: true },
      { region: 'US', industry: 'Electrical', cxProcurementStatus: true, sx10Enabled: false, expected: false },
      { region: 'CA', industry: 'Mechanical', cxProcurementStatus: true, sx10Enabled: false, expected: true },
      { region: 'CA', industry: 'Electrical', cxProcurementStatus: false, sx10Enabled: false, expected: true },
      { region: 'CA', industry: 'Electrical', cxProcurementStatus: true, sx10Enabled: false, expected: false },
      { region: 'CA', industry: 'Mechanical', cxProcurementStatus: true, sx10Enabled: true, expected: true },
    ].forEach((testCase) => {
      it('should set sendSX20BomHidden$ based on selected estimate region, industry and access to cx procurement feature', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const stateService = TestBed.inject(StateService);
        const selectedEstimate = {
          region: testCase.region,
          industry: testCase.industry,
        } as any;
        stateService.selectedEstimate$ = of(selectedEstimate);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) =>{
          if (flag === 'TruEst_CX_Procurement') {
            return signal(testCase.cxProcurementStatus);
          }
          else if(flag === 'TruEst_DEV_SX10NA') {
            return signal(testCase.sx10Enabled);
          }
          else{
            return signal(false);
          } 
        });

        const fixture = TestBed.createComponent(SummaryComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.sendSX20BomHidden$.value).toEqual(testCase.expected);
      });
    });
  });

  describe('send bom button SX 1.0', () => {
    [
      { disabled: true, tooltipText: 'summaryFeature.sendBomTooltip' },
      { disabled: false, tooltipText: 'summaryFeature.sendBomText' },
    ].forEach((input) => {
      it('should set tooltipText based on button state ${enabled}', () => {
        const fixture = TestBed.createComponent(SummaryComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;
        component.isGridEmpty$.next(input.disabled);

        expect(component.toolbarItems.length).toBe(4);
        component.toolbarItems[0].tooltipText$.subscribe((text) => expect(text).toEqual(input.tooltipText));
      });
    });

    it('should handle item click', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const sendToProcurementToolbarItem = fixture.componentInstance.toolbarItems.find(
        (i) => i.id === 'sendBomButtonToolbarItem'
      );

      fixture.componentInstance.onSendToSX10BomButtonClicked = jest.fn();
      sendToProcurementToolbarItem.itemClicked({});
      fixture.detectChanges();
      expect(fixture.componentInstance.onSendToSX10BomButtonClicked).toHaveBeenCalled();
    });

    it('onSendToSX10BomButtonClicked - success bom transfer', () => {
      const bomTransferService = TestBed.inject(BomTransferService);
      const bomTransferSpy = jest.spyOn(bomTransferService, 'createBom').mockReturnValue(of({ bomId: 'BOM Created' }));
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');

      fixture.componentInstance.onSendToSX10BomButtonClicked();
      fixture.detectChanges();
      expect(bomTransferSpy).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith('newSummary.contentProcurement.publishItemsSuccessMessage');
    });

    it('onSendToSX10BomButtonClicked - failed bom transfer', () => {
      const bomTransferService = TestBed.inject(BomTransferService);
      const bomTransferSpy = jest.spyOn(bomTransferService, 'createBom').mockReturnValue(throwError(() => new Error('FailedToCreateBOM')));
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');

      fixture.componentInstance.onSendToSX10BomButtonClicked();
      fixture.detectChanges();
      expect(bomTransferSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('newSummary.contentProcurement.publishItemsFailedMessage');
    });

    [
      { region: 'UK', sx10Enabled: true, expected: true },
      { region: 'CA', sx10Enabled: false, expected: true },
      { region: 'US', sx10Enabled: true, expected: false },
      { region: 'UK', sx10Enabled: false, expected: true },
      { region: 'CA', sx10Enabled: true, expected: false },
      { region: 'US', sx10Enabled: false, expected: true },

    ].forEach((testCase) => {
      it('should set sendBomHidden$ based on selected estimate region and access to sx10 procurement feature', () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
        const stateService = TestBed.inject(StateService);
        const selectedEstimate = {
          region: testCase.region,
          industry: 'Mechanical',
        } as any;
        stateService.selectedEstimate$ = of(selectedEstimate);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(testCase.sx10Enabled));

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

        expect(component.toolbarItems.length).toBe(4);
        component.toolbarItems[2].tooltipText$.subscribe((text) => expect(text).toEqual(input.tooltipText));
      });
    });

    it('should handle item click', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      const updatePricesButtonToolbarItem = fixture.componentInstance.toolbarItems.find(
        (i) => i.id === 'updatePricesButtonToolbarItem'
      );

      fixture.componentInstance.onUpdatePricesButtonClicked = jest.fn();
      updatePricesButtonToolbarItem.itemClicked({});
      fixture.detectChanges();
      expect(fixture.componentInstance.onUpdatePricesButtonClicked).toHaveBeenCalled();
    });

    it('should start manufacturerPricingUpdate', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      const startPricingUpdateSpy = jest.spyOn(manufacturerPriceUpdateFacade, 'manufacturerPricingUpdate');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      fixture.componentInstance.onUpdatePricesButtonClicked();

      expect(startPricingUpdateSpy).toHaveBeenCalledTimes(1);
    });

    it('should start apply manufacturer prices update if calculateStateMachine feature is enabled', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      const applyManufacturerPriceUpdatesSpy = jest.spyOn(manufacturerPriceUpdateFacade, 'applyManufacturerPriceUpdates');

      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureCalculationsStateMachine$ = of(true);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const stateService = TestBed.inject(StateService);
      const selectedEstimate = {
        id: 'id-1',
      } as any;
      stateService.selectedEstimate$ = of(selectedEstimate);

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      fixture.componentInstance.onUpdatePricesButtonClicked();

      expect(applyManufacturerPriceUpdatesSpy).toHaveBeenCalledTimes(1);
    });

    it('should close progress dialog after progress is 100% and display a success toast message', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      manufacturerPriceUpdateFacade.pricingUpdateStatus$ = of({
        progress: 100,
        progressText: ManufacturerPriceUpdateStatus.PricingUpdateCompleted,
      });

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.componentInstance.progressDialogRef = { close: jest.fn() } as any;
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
      jest.spyOn(toastService, 'error');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.componentInstance.progressDialogRef = { close: jest.fn() } as any;
      fixture.detectChanges();

      expect(fixture.componentInstance.progressDialogRef.close).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(
        `summaryFeature.${ManufacturerPriceUpdateStatus.PricingUpdateFailed}`
      );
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
        const confirmSpy = jest.spyOn(dialogService, 'quitCreatingConfirmation').mockReturnValue({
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

        const confirmSpy = jest.spyOn(dialogService, 'quitCreatingConfirmation').mockReturnValue({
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
      const loadNotificationsSpy = jest.spyOn(summaryFacade, 'loadSummaryNotifications');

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

        const loadNotificationsSpy = jest.spyOn(summaryFacade, 'loadSummaryNotifications');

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

      const loadNotificationsSpy = jest.spyOn(summaryFacade, 'loadSummaryNotifications');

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
      jest.spyOn(manufacturerPriceUpdateFacade, 'createManufacturerPriceUpdateConnection');
      Guid.create = jest.fn().mockReturnValue('manufacturerPriceUpdateId');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      expect(manufacturerPriceUpdateFacade.createManufacturerPriceUpdateConnection).toHaveBeenCalledWith(
        'manufacturerPriceUpdateId'
      );
    });
  });

  describe('Disconnect Manufacturer Price Update', () => {
    it('should disconnect manufacturer price update when page is destroyed', () => {
      const manufacturerPriceUpdateFacade = TestBed.inject(ManufacturerPriceUpdateFacade);
      jest.spyOn(manufacturerPriceUpdateFacade, 'disconnectManufacturerPriceUpdate');
      Guid.create = jest.fn().mockReturnValue('manufacturerPriceUpdateId');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      fixture.destroy();

      expect(manufacturerPriceUpdateFacade.disconnectManufacturerPriceUpdate).toHaveBeenCalledWith(
        'manufacturerPriceUpdateId'
      );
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
  //     jest.spyOn(toastService, 'success');
  //     const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
  //     jest.spyOn(estimateLineItemSummaryService, 'updateManufacturerPrices').mockReturnValue(of(true));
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
  //     jest.spyOn(toastService, 'error');
  //     const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemSummaryService);
  //     jest.spyOn(estimateLineItemSummaryService, 'updateManufacturerPrices').mockReturnValue(throwError(() => new Error('error')));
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
