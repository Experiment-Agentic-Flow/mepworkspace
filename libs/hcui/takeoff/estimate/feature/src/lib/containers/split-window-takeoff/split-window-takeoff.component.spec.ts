import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffToolbarComponent } from '@hcworkspace/takeoff/estimate/ui';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { SplitWindowTakeoffComponent } from './split-window-takeoff.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('SplitWindowTakeoffComponent', () => {
  let component: SplitWindowTakeoffComponent;
  let fixture: ComponentFixture<SplitWindowTakeoffComponent>;
  let stateService: jasmine.SpyObj<StateService>;
  let coreTakeoffFacade: CoreTakeoffFacade;
  let estimateTakeoffFacade: EstimateTakeoffFacade;

  beforeEach(() => {
    stateService = jasmine.createSpyObj<StateService>('StateService', [
      'selectedEstimate$',
      'hvacIndustryEnabled$',
      'isAssembliesTakeoffEnabled$',
      'featureSaveEditedAssembly$',
      'userId$',
      'isPrimaryDrawingDetached$',
      'isPrimaryDrawingDetachable$',
      'disconnectTakeoffHub',
      'createTakeoffHubConnection',
      'showLinkLineItemSnackbar',
    ]);
    estimateTakeoffFacade = MockService(EstimateTakeoffFacade);

    coreTakeoffFacade = MockService(CoreTakeoffFacade);

    TestBed.configureTestingModule({
      declarations: [
        SplitWindowTakeoffComponent,
        MockComponent(TakeoffBottomPanelComponent),
        MockComponent(TakeoffToolbarComponent),
      ],
      imports: [RouterTestingModule],
      providers: [
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
      ],
    });
    fixture = TestBed.createComponent(SplitWindowTakeoffComponent);
    component = fixture.componentInstance;

    stateService.selectedEstimate$ = EMPTY;
    stateService.hvacIndustryEnabled$ = EMPTY;
    stateService.isAssembliesTakeoffEnabled$ = EMPTY;
    stateService.featureSaveEditedAssembly$ = EMPTY;
    stateService.userId$ = EMPTY;
    stateService.isPrimaryDrawingDetached$ = EMPTY;
    stateService.isPrimaryDrawingDetachable$ = EMPTY;
    stateService.selectedEstimateId$ = EMPTY;
    stateService.disconnectTakeoffHub.and.callFake(() => {});
    stateService.currentAnnotationLinkedQty$ = EMPTY;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    [
      { industry: DiscriminatorIndustry.HVAC, expectedResult: true },
      { industry: DiscriminatorIndustry.Electrical, expectedResult: false },
    ].forEach(({ industry, expectedResult }) => {
      it('should set showHvacTakeoff$', () => {
        stateService.selectedEstimate$ = of(<Estimate>{ industry });
        stateService.hvacIndustryEnabled$ = of(true);

        component.ngOnInit();

        let result: boolean;
        component.showHvacTakeoff$.subscribe({
          next: (value) => (result = value),
        });

        expect(result).toBe(expectedResult);
      });
    });

    [
      { industry: DiscriminatorIndustry.HVAC, expectedResult: false },
      { industry: DiscriminatorIndustry.Electrical, expectedResult: true },
    ].forEach(({ industry, expectedResult }) => {
      it('should set showAssembliesTakeoff$', () => {
        stateService.selectedEstimate$ = of(<Estimate>{ industry });
        stateService.isAssembliesTakeoffEnabled$ = of(true);

        component.ngOnInit();

        let result: boolean;
        component.showAssembliesTakeoff$.subscribe({
          next: (value) => (result = value),
        });

        expect(result).toBe(expectedResult);
      });
    });

    [
      { featureSaveEditedAssemblyValue: true, expectedResult: true },
      { featureSaveEditedAssemblyValue: false, expectedResult: false },
    ].forEach(({ featureSaveEditedAssemblyValue, expectedResult }) => {
      it('should set showEstimateAssembliesTakeoff$', () => {
        stateService.selectedEstimate$ = of(<Estimate>{ industry: DiscriminatorIndustry.HVAC });
        stateService.isAssembliesTakeoffEnabled$ = of(true);
        stateService.featureSaveEditedAssembly$ = of(featureSaveEditedAssemblyValue);

        component.ngOnInit();

        let result: boolean;
        component.showEstimateAssembliesTakeoff$.subscribe({
          next: (value) => (result = value),
        });

        expect(result).toBe(expectedResult);
      });
    });

    it('should set estimate id and user id', () => {
      stateService.selectedEstimateId$ = of('test_id');
      stateService.userId$ = of('test_id');

      component.ngOnInit();

      expect(stateService.createTakeoffHubConnection).toHaveBeenCalledWith('test_id', 'test_id');
    });

    it('should navigate to graphical takeoff when the primary window is not detached', () => {
      stateService.isPrimaryDrawingDetachable$ = of(true);
      stateService.isPrimaryDrawingDetached$ = of(false);
      const router = TestBed.inject(Router);
      const spy = spyOn(router, 'navigate');

      component.ngOnInit();

      expect(spy).toHaveBeenCalledWith(['graphical-takeoff']);
    });

    it('should not navigate to graphical takeoff when the primary window is already detached', () => {
      stateService.isPrimaryDrawingDetachable$ = of(true);
      stateService.isPrimaryDrawingDetached$ = of(true);
      const router = TestBed.inject(Router);
      const spy = spyOn(router, 'navigate');

      component.ngOnInit();

      expect(spy).not.toHaveBeenCalled();
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffCount with updated quantity when currentAnnotationLinkedQty emits', () => {
      const expectedCount = 1;
      const expectedLenght = 2;
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const updateTakeoffCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffCount');
      const mockQuantity = {
        countedCount: expectedCount,
        countedLength: expectedLenght,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(updateTakeoffCountSpy).toHaveBeenCalledOnceWith(expectedCount);
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffCount with null when currentAnnotationLinkedQty emits without countedCount', () => {
      const expectedLenght = 2;
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const updateTakeoffCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffCount');
      const mockQuantity = {
        countedLength: expectedLenght,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(updateTakeoffCountSpy).toHaveBeenCalledOnceWith(null);
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffLength with updated quantity when currentAnnotationLinkedQty emits', () => {
      const expectedCount = 1;
      const expectedLenght = 2;
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const updateTakeoffCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffLength');
      const mockQuantity = {
        countedCount: expectedCount,
        countedLength: expectedLenght,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(updateTakeoffCountSpy).toHaveBeenCalledOnceWith(expectedLenght);
    });

    it('updateTakeoffCountOnAnnotationDrawn should call coreTakeoffFacade.updateTakeoffLength with null when currentAnnotationLinkedQty emits without countedLenght', () => {
      const expectedCount = 1;
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const updateTakeoffCountSpy = spyOn(coreTakeoffFacade, 'updateTakeoffLength');
      const mockQuantity = {
        countedCount: expectedCount,
      } as Quantities;
      stateService.currentAnnotationLinkedQty$ = of(mockQuantity);

      component.ngOnInit();

      expect(updateTakeoffCountSpy).toHaveBeenCalledOnceWith(null);
    });
  });

  describe('onTakeoffToolbarSearch', () => {
    it('should set active bottom panel type to library', () => {
      component.activeBottomPanel = null;

      component.onTakeOffToolbarSearch();

      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.Library);
    });
  });

  describe('onTakeoffToolbarFavorites', () => {
    it('should set active bottom panel type to audit trail', () => {
      component.activeBottomPanel = null;

      component.onTakeOffToolbarAuditTrail();

      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.AuditTrail);
    });
  });

  describe('onTakeoffToolbarAddCustomItem', () => {
    it('should set active bottom panel type to custom item', () => {
      component.activeBottomPanel = null;

      component.onTakeOffToolbarAddCustomItem();

      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.CustomItem);
    });
  });

  describe('onTakeoffToolbarHvacTakeoff', () => {
    it('should set active bottom panel type to favorites', () => {
      component.activeBottomPanel = null;

      component.onTakeOffToolbarFavoritesTakeoff();

      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.Favorites);
    });
  });

  describe('onTakeoffToolbarHvacTakeoff', () => {
    it('should set active bottom panel type to hvac', () => {
      component.activeBottomPanel = null;

      component.onTakeoffToolbarHvacTakeoff();

      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.HVAC);
    });
  });

  describe('onTakeoffToolbarAssembliesTakeoff', () => {
    it('should set active bottom panel type to assemblies', () => {
      component.activeBottomPanel = null;

      component.onTakeoffToolbarAssembliesTakeoff();

      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.Assemblies);
    });
  });

  describe('onTakeoffToolbarEstimateAssembliesTakeoff', () => {
    it('should set active bottom panel type to estimate assemblies', () => {
      component.activeBottomPanel = null;

      component.onTakeoffToolbarEstimateAssembliesTakeoff();

      expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.EstimateAssemblies);
    });
  });

  describe('onLinkChange', () => {
    it('should not open snack bar', () => {
      const input = {
        isOpen: false,
        lineItem: { id: 'test_id', itemDescription: 'test_description' } as EstimateLineItem,
        isAnnotationDetailsPanelVisible: false,
        lineItemType: AnnotationGroupType.lengthTakeoff,
      };

      component.onLinkChange(input);

      expect(stateService.showLinkLineItemSnackbar).not.toHaveBeenCalled();
    });

    it('should open snack bar', () => {
      const input = {
        isOpen: true,
        lineItem: <EstimateLineItem>{ id: 'test_id', itemDescription: 'test_description' },
        isAnnotationDetailsPanelVisible: false,
        lineItemType: AnnotationGroupType.lengthTakeoff,
      };

      component.onLinkChange(input);

      expect(stateService.showLinkLineItemSnackbar).toHaveBeenCalledOnceWith(
        'test_id',
        'test_description',
        AnnotationGroupType.lengthTakeoff
      );
    });
  });

  describe('onSelectItemIdFromAuditTrail', () => {
    it('should call selectAnnotationByEstimateLineItemId method in order to select annotation corresponding to selected audit trail item', () => {
      const selectedLineItemId = 'test_id';
      const spy = spyOn(estimateTakeoffFacade, 'selectAnnotationByEstimateLineItemId');

      component.onSelectItemIdFromAuditTrail(selectedLineItemId);

      expect(spy).toHaveBeenCalledOnceWith(selectedLineItemId);
    });
  });

  describe('ngOnDestroy', () => {
    it('should disconnect takeoff hub on destroy', () => {
      component.ngOnDestroy();

      expect(stateService.disconnectTakeoffHub).toHaveBeenCalled();
    });
  });
});
