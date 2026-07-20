import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import {
  BomTransferService,
  PricingUpdateFacade,
  PricingUpdateStatus,
  ProcurementService,
  StateService,
  SummaryFacade,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepToolbarComponent } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxFileUploaderModule, DxTemplateModule } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { EMPTY, Observable, of, throwError } from 'rxjs';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { UpdatePricesComponent } from '../components/update-prices/update-prices.component';
import { SummaryComponent } from './summary.component';
import { ESTIMATE_BOM_TRANSFER_BASE_URI } from '@hcworkspace/hcui/takeoff/summary/tokens';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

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
      getFlagStatus: () => signal(false),
    });

    const summaryFacadeStub = MockService(SummaryFacade, {
      loadSummaryNotifications() {},
    });

    const pricingUpdateFacadeStub = MockService(PricingUpdateFacade, {
      pricingUpdateStatus$: of({ progress: 0, progressText: '' }),
      signalRConnected: signal(true),
      applyPricingUpdates() {},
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

    await TestBed.configureTestingModule({
      declarations: [
        SummaryComponent,
        MockComponent(SummaryGridComponent),
        MockComponent(MepToolbarComponent),
        MockComponent(UpdatePricesComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: SummaryFacade, useFactory: () => summaryFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ProcurementService, useFactory: () => procurementServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: MepDialogService, useFactory: () => dialogServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: PricingUpdateFacade, useFactory: () => pricingUpdateFacadeStub },
        { provide: ESTIMATE_BOM_TRANSFER_BASE_URI, useFactory: () => bomTransferUri },
        { provide: BomTransferService, useFactory: () => bomTransferServiceStub },
        { provide: ProjectsFacade, useFactory: () => projectFacadeStub },
        provideZoneChangeDetection(),
      ],
      imports: [
        RouterTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule,
        DxFileUploaderModule,
        DxTemplateModule,
      ],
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
      component.isGridEmpty.set(false);
      fixture.detectChanges();

      component.onGridEmptyStatusCheck(true);

      expect(component.isGridEmpty()).toEqual(true);
    });

    it('should set isGridEmpty$ to false if event is false', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      const component = fixture.componentInstance;
      component.isGridEmpty.set(true);
      fixture.detectChanges();

      component.onGridEmptyStatusCheck(false);

      expect(component.isGridEmpty()).toEqual(false);
    });
  });

  it('should set toolbar items', () => {
    const fixture = TestBed.createComponent(SummaryComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(component.toolbarItems.length).toBe(2);

    expect(component.toolbarItems[0]).toEqual(
      expect.objectContaining({
        iconOnly: false,
        template: 'customAction',
        text: 'summaryFeature.sendBomText',
      })
    );
    expect(component.toolbarItems[0].templateClass()).toBe('theme-button-secondary btn-sm');

    expect(component.toolbarItems[1]).toEqual(
      expect.objectContaining({
        iconOnly: false,
        template: 'customAction',
        text: 'summaryFeature.updatePricesText',
      })
    );
    expect(component.toolbarItems[1].templateClass()).toEqual('theme-button-secondary btn-sm ticons ticons-autorenew');
    expect(component.toolbarItems[1].tooltip()).toEqual('summaryFeature.updatePricesEmptyListTooltip');
  });

  describe('send bom button SX 1.0', () => {
    [
      { gridEmpty: true, isSX10UnsupportedEstimate: true, tooltipText: 'summaryFeature.sendBomOldEstimateTooltip' },
      { gridEmpty: true, isSX10UnsupportedEstimate: false, tooltipText: 'summaryFeature.sendBomEmptyListTooltip' },
      { gridEmpty: false, isSX10UnsupportedEstimate: false, tooltipText: 'summaryFeature.sendBomText' },
    ].forEach((input) => {
      it('should set tooltipText based on button state ${enabled}', () => {
        const fixture = TestBed.createComponent(SummaryComponent);
        fixture.detectChanges();
        const component = fixture.componentInstance;
        component.isGridEmpty.set(input.gridEmpty);
        component.isSX10UnsupportedEstimate.set(input.isSX10UnsupportedEstimate);

        expect(component.toolbarItems.length).toBe(2);
        expect(component.toolbarItems[0].isVisible()).toEqual(true);
        expect(component.toolbarItems[0].tooltip()).toEqual(input.tooltipText);
        expect(component.toolbarItems[0].isDisabled()).toEqual(input.gridEmpty || input.isSX10UnsupportedEstimate);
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
      const bomTransferSpy = jest
        .spyOn(bomTransferService, 'createBom')
        .mockReturnValue(throwError(() => new Error('FailedToCreateBOM')));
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
      { region: 'UK', expected: true },
      { region: 'CA', expected: false },
      { region: 'US', expected: false },
    ].forEach((testCase) => {
      it('should set sendBomHidden$ based on selected estimate region', () => {
        const stateService = TestBed.inject(StateService);
        const selectedEstimate = {
          region: testCase.region,
          industry: 'Mechanical',
          createdDate: '2024-11-27',
        } as any;
        stateService.selectedEstimate$ = of(selectedEstimate);

        const fixture = TestBed.createComponent(SummaryComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.sendBomHidden()).toEqual(testCase.expected);
        expect(component.isSX10UnsupportedEstimate()).toEqual(true);
      });
    });
  });

  describe('update prices button', () => {
    [true, false].forEach((gridEmpty) => {
      it(`should set isDisabled on ${gridEmpty} when gridEmpty set on ${gridEmpty}`, () => {
        {
          const fixture = TestBed.createComponent(SummaryComponent);
          fixture.detectChanges();
          const component = fixture.componentInstance;
          component.isGridEmpty.set(gridEmpty);

          expect(component.toolbarItems.length).toBe(2);
          expect(component.toolbarItems[1].isDisabled()).toEqual(gridEmpty);
        }
      });
    });

    [true, false].forEach((signalRConnected) => {
      it(`should set isDisabled on ${!signalRConnected} when signalRConnected set on ${signalRConnected}`, () => {
        {
          const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
          pricingUpdateFacade.signalRConnected = signal(signalRConnected);

          const fixture = TestBed.createComponent(SummaryComponent);
          fixture.detectChanges();
          const component = fixture.componentInstance;
          component.isGridEmpty.set(false);

          expect(component.toolbarItems.length).toBe(2);
          expect(component.toolbarItems[1].isDisabled()).toEqual(!signalRConnected);
        }
      });
    });

    it('should show empty list tooltip when grid is empty', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      expect(component.toolbarItems[1].tooltip()).toEqual('summaryFeature.updatePricesEmptyListTooltip');
    });

    it('should show tooltip when grid not empty', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of({
        region: 'US',
        industry: 'Mechanical',
        createdDate: '2025-01-01',
      } as any);

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      const component = fixture.componentInstance;
      component.isGridEmpty.set(false);

      expect(component.toolbarItems[1].tooltip()).toEqual('summaryFeature.updatePricesTooltip');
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

    it('should open update prices confirmation dialog when update prices button is clicked', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      fixture.componentInstance.onUpdatePricesButtonClicked();
      fixture.detectChanges();

      expect(fixture.componentInstance.showUpdatePricesDialog()).toBeTrue();
      expect(fixture.debugElement.query(By.directive(UpdatePricesComponent))).toBeTruthy();
    });

    it('should close update prices dialog when update-prices closed event fires', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.componentInstance.showUpdatePricesDialog.set(true);
      fixture.detectChanges();

      const updatePrices = fixture.debugElement.query(By.directive(UpdatePricesComponent));
      const updatePricesInstance = updatePrices.componentInstance as UpdatePricesComponent;

      updatePricesInstance.closed.emit();
      fixture.detectChanges();

      expect(fixture.componentInstance.showUpdatePricesDialog()).toBeFalse();
      expect(fixture.debugElement.query(By.directive(UpdatePricesComponent))).toBeNull();
    });

    it('should call onUpdatePricesConfirmed when update-prices confirmed event fires', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.componentInstance.showUpdatePricesDialog.set(true);
      fixture.detectChanges();

      jest.spyOn(fixture.componentInstance, 'onUpdatePricesConfirmed');

      const updatePrices = fixture.debugElement.query(By.directive(UpdatePricesComponent));
      const updatePricesInstance = updatePrices.componentInstance as UpdatePricesComponent;

      updatePricesInstance.confirmed.emit();
      fixture.detectChanges();

      expect(fixture.componentInstance.onUpdatePricesConfirmed).toHaveBeenCalled();
    });

    it('should start apply manufacturer prices update if calculateStateMachine feature is enabled', () => {
      const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
      const applyManufacturerPriceUpdatesSpy = jest.spyOn(pricingUpdateFacade, 'applyPricingUpdates');

      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(true));
      const stateService = TestBed.inject(StateService);
      const selectedEstimate = {
        id: 'id-1',
      } as any;
      stateService.selectedEstimate$ = of(selectedEstimate);

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      fixture.componentInstance.onUpdatePricesConfirmed({ updatePrices: true, overwritePrices: false });

      expect(applyManufacturerPriceUpdatesSpy).toHaveBeenCalledTimes(1);
    });

    it('should show progress dialog when starting update prices process', () => {
      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      fixture.componentInstance.onUpdatePricesConfirmed({ updatePrices: true, overwritePrices: false });

      expect(fixture.componentInstance.progressDialogRef).toBeDefined();
    });

    it('should close progress dialog after progress is 100% and display a success toast message', () => {
      const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
      pricingUpdateFacade.pricingUpdateStatus$ = of({
        progress: 100,
        progressText: PricingUpdateStatus.PricingUpdateCompleted,
      });

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'success');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.componentInstance.progressDialogRef = { close: jest.fn() } as any;
      fixture.detectChanges();

      expect(fixture.componentInstance.progressDialogRef.close).toHaveBeenCalledTimes(1);
      expect(toastService.success).toHaveBeenCalledWith(`summaryFeature.${PricingUpdateStatus.PricingUpdateCompleted}`);
    });

    it('should close progress dialog when pricing updated failed and display an error toast message', () => {
      const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
      pricingUpdateFacade.pricingUpdateStatus$ = of({
        progress: 70,
        progressText: PricingUpdateStatus.PricingUpdateFailed,
      });

      const toastService = TestBed.inject(MepToastService);
      jest.spyOn(toastService, 'error');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.componentInstance.progressDialogRef = { close: jest.fn() } as any;
      fixture.detectChanges();

      expect(fixture.componentInstance.progressDialogRef.close).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(`summaryFeature.${PricingUpdateStatus.PricingUpdateFailed}`);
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

  describe('Create Pricing Update Connection', () => {
    it('should create manufacturer price update connection when page is loading', () => {
      const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
      jest.spyOn(pricingUpdateFacade, 'createPricingUpdateConnection');
      Guid.create = jest.fn().mockReturnValue('pricingUpdateId');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();

      expect(pricingUpdateFacade.createPricingUpdateConnection).toHaveBeenCalledWith('pricingUpdateId');
    });
  });

  describe('Disconnect Pricing Update', () => {
    it('should disconnect manufacturer price update when page is destroyed', () => {
      const pricingUpdateFacade = TestBed.inject(PricingUpdateFacade);
      jest.spyOn(pricingUpdateFacade, 'disconnectPricingUpdate');
      Guid.create = jest.fn().mockReturnValue('pricingUpdateId');

      const fixture = TestBed.createComponent(SummaryComponent);
      fixture.detectChanges();
      fixture.destroy();

      expect(pricingUpdateFacade.disconnectPricingUpdate).toHaveBeenCalledWith('pricingUpdateId');
    });
  });
});
