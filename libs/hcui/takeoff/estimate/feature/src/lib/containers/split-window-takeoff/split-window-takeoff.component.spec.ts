import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SplitWindowTakeoffComponent } from './split-window-takeoff.component';
import { StateService } from '../../application-services/state.service';
import { EMPTY, of } from 'rxjs';
import { MockComponent } from 'ng-mocks';
import { TakeoffBottomPanelComponent } from '../../components/takeoff-bottom-panel/takeoff-bottom-panel.component';
import { TakeoffToolbarComponent } from '@hcworkspace/takeoff/estimate/ui';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';

describe('SplitWindowTakeoffComponent', () => {
  let component: SplitWindowTakeoffComponent;
  let fixture: ComponentFixture<SplitWindowTakeoffComponent>;
  let stateService: jasmine.SpyObj<StateService>;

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

    TestBed.configureTestingModule({
      declarations: [
        SplitWindowTakeoffComponent,
        MockComponent(TakeoffBottomPanelComponent),
        MockComponent(TakeoffToolbarComponent),
      ],
      imports: [RouterTestingModule],
      providers: [{ provide: StateService, useValue: stateService }],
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

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  [
    { industry: DiscriminatorIndustry.HVAC, expectedResult: true },
    { industry: DiscriminatorIndustry.Electrical, expectedResult: false },
  ].forEach(({ industry, expectedResult }) => {
    it('should set showHvacTakeoff$', () => {
      stateService.selectedEstimate$ = of(<any>{ industry });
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
      stateService.selectedEstimate$ = of(<any>{ industry });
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
      stateService.selectedEstimate$ = of(<any>{ industry: DiscriminatorIndustry.HVAC });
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

  it('should set active bottom panel type to library', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarSearch();

    expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.Library);
  });

  it('should set active bottom panel type to audit trail', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarAuditTrail();

    expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.AuditTrail);
  });

  it('should set active bottom panel type to custom item', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarAddCustomItem();

    expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.CustomItem);
  });

  it('should set active bottom panel type to favorites', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarFavoritesTakeoff();

    expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.Favorites);
  });

  it('should set active bottom panel type to hvac', () => {
    component.activeBottomPanel = null;

    component.onTakeoffToolbarHvacTakeoff();

    expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.HVAC);
  });

  it('should set active bottom panel type to assemblies', () => {
    component.activeBottomPanel = null;

    component.onTakeoffToolbarAssembliesTakeoff();

    expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.Assemblies);
  });

  it('should set active bottom panel type to estimate assemblies', () => {
    component.activeBottomPanel = null;

    component.onTakeoffToolbarEstimateAssembliesTakeoff();

    expect(component.activeBottomPanel).toBe(TakeoffBottomPanelType.EstimateAssemblies);
  });

  it('should not open snack bar', () => {
    const input = {
      isOpen: false,
      lineItem: null,
      isAnnotationDetailsPanelVisible: false,
      takeoffTool: null,
    };

    component.onLinkChange(input);

    expect(stateService.showLinkLineItemSnackbar).not.toHaveBeenCalled();
  });

  it('should open snack bar', () => {
    const takeoffTool = <any>{};
    const input = {
      isOpen: true,
      lineItem: <any>{ id: 'test_id', itemDescription: 'test_description' },
      isAnnotationDetailsPanelVisible: false,
      takeoffTool,
    };

    component.onLinkChange(input);

    expect(stateService.showLinkLineItemSnackbar).toHaveBeenCalledOnceWith('test_id', 'test_description', takeoffTool);
  });

  it('should disconnect takeoff hub on destroy', () => {
    component.ngOnDestroy();

    expect(stateService.disconnectTakeoffHub).toHaveBeenCalled();
  });
});
