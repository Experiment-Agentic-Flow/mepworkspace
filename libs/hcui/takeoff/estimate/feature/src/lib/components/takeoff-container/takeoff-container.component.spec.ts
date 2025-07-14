import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { FavoriteTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { LibraryTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/library/feature';
import { TakeoffAuditTrailComponent } from '@hcworkspace/takeoff/estimate/feature';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import {
  EstimateAssembliesGridComponent,
  EstimateAssembliesTakeoffContainerComponent,
} from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { HvacTakeoffComponent } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { RecommendedTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/recommended/feature';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TakeoffContainerComponent } from './takeoff-container.component';
import { signal } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TakeoffPanelSwitcherComponent } from '../../containers/takeoff-panel-switcher/takeoff-panel-switcher.component';
import { TakeoffToolbarItemsService } from '@hcworkspace/takeoff/estimate/data-access';

describe('TakeoffContainerComponent', () => {
  let component: TakeoffContainerComponent;
  let fixture: ComponentFixture<TakeoffContainerComponent>;
  let coreTakeoffFacade: CoreTakeoffFacade;
  let takeoffToolbarItemsServiceMock: Partial<TakeoffToolbarItemsService>;

  beforeEach(() => {
    coreTakeoffFacade = MockService(CoreTakeoffFacade, { activeTakeoff$: of({} as ActiveTakeoff) });
    takeoffToolbarItemsServiceMock = {
      showHvacTakeoff: signal(true),
      showAssembliesTakeoff: signal(false),
      showEstimateAssembliesTakeoff: signal(true),
      showRecommendedTakeoff: signal(false),
      designationsEnabled: signal(true),
      isAutoFittingsEnabled: signal(false),
    };

    TestBed.configureTestingModule({
      declarations: [
        TakeoffContainerComponent,
        MockComponent(TakeoffToolbarComponent),
        MockComponent(TakeoffAuditTrailComponent),
        MockComponent(HvacTakeoffComponent),
        MockComponent(LibraryTakeoffSearchComponent),
        MockComponent(CustomItemsTakeoffSearchComponent),
        MockComponent(EstimateAssembliesGridComponent),
        MockComponent(EstimateAssembliesTakeoffContainerComponent),
        MockComponent(FavoriteTakeoffSearchComponent),
        MockComponent(AssemblyTakeoffSearchComponent),
        MockComponent(RecommendedTakeoffSearchComponent),
        MockComponent(TakeoffPanelSwitcherComponent),
      ],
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
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        { provide: FeatureFlagsApi, useValue: MockService(FeatureFlagsApi) },
        { provide: DrawingsApi, useValue: MockService(DrawingsApi) },
        { provide: EstimatesApi, useValue: MockService(EstimatesApi) },
        { provide: TakeoffToolbarItemsService, useValue: takeoffToolbarItemsServiceMock },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(TakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set AuditTrail as active panel', () => {
      createComponent();
      component.ngOnInit();

      expect(component.activeToolbarItem).toEqual(ToolbarOptions.AuditTrail);
    });

    describe('TakeoffToolbarItemsService properties', () => {
      it('should return showHvacTakeoff with correct value from takeoffToolbarItemsService ', () => {
        createComponent();

        expect(component.showHvacTakeoff).toBe(true);
      });

      it('should return showAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
        createComponent();

        expect(component.showAssembliesTakeoff).toBe(false);
      });

      it('should return showEstimateAssembliesTakeoff with correct value from takeoffToolbarItemsService ', () => {
        createComponent();

        expect(component.showEstimateAssembliesTakeoff).toBe(true);
      });

      it('should return showRecommendedTakeoff with correct value from takeoffToolbarItemsService ', () => {
        createComponent();

        expect(component.showRecommendedTakeoff).toBe(false);
      });
      it('should return designationsEnabled with correct value from takeoffToolbarItemsService ', () => {
        createComponent();

        expect(component.designationsEnabled).toBe(true);
      });
      it('should return isAutoFittingsEnabled with correct value from takeoffToolbarItemsService ', () => {
        createComponent();

        expect(component.isAutoFittingsEnabled).toBe(false);
      });
    });
  });

  describe('TakeoffPanelSwitcherComponent elements ', () => {
    beforeEach(() => {
      TestBed.resetTestingModule()
        .configureTestingModule({
          declarations: [
            TakeoffContainerComponent,
            TakeoffPanelSwitcherComponent, //real component in order to be able to access children
            MockComponent(TakeoffToolbarComponent),
            MockComponent(TakeoffAuditTrailComponent),
            MockComponent(HvacTakeoffComponent),
            MockComponent(LibraryTakeoffSearchComponent),
            MockComponent(CustomItemsTakeoffSearchComponent),
            MockComponent(EstimateAssembliesGridComponent),
            MockComponent(EstimateAssembliesTakeoffContainerComponent),
            MockComponent(FavoriteTakeoffSearchComponent),
            MockComponent(AssemblyTakeoffSearchComponent),
            MockComponent(RecommendedTakeoffSearchComponent),
          ],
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
            { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
            { provide: FeatureFlagsApi, useValue: MockService(FeatureFlagsApi) },
            { provide: DrawingsApi, useValue: MockService(DrawingsApi) },
            { provide: EstimatesApi, useValue: MockService(EstimatesApi) },
            { provide: TakeoffToolbarItemsService, useValue: takeoffToolbarItemsServiceMock },
          ],
        })
        .compileComponents();
    });

    [{ autoFittingsEnabled: false }, { autoFittingsEnabled: true }].forEach((testCase) => {
      it(`should render Favorites with isAutoFittingsEnabled value (${testCase.autoFittingsEnabled}) in isAutoFittingsEnabled$ observable`, () => {
        (takeoffToolbarItemsServiceMock.isAutoFittingsEnabled as any).set(testCase.autoFittingsEnabled);
        createComponent();
        component.activePanel = TakeoffBottomPanelType.Favorites;
        fixture.detectChanges();

        const favoritesElement = fixture.debugElement.query(By.css('mep-favorite-takeoff'));
        expect(favoritesElement.componentInstance.isAutoFittingsEnabled).toBe(testCase.autoFittingsEnabled);
      });
    });

    [{ autoFittingsEnabled: false }, { autoFittingsEnabled: true }].forEach((testCase) => {
      it(`should render Library with isAutoFittingsEnabled value (${testCase.autoFittingsEnabled}) in isAutoFittingsEnabled$ observable`, () => {
        (takeoffToolbarItemsServiceMock.isAutoFittingsEnabled as any).set(testCase.autoFittingsEnabled);
        createComponent();
        component.activePanel = TakeoffBottomPanelType.Library;
        fixture.detectChanges();

        const libraryElement = fixture.debugElement.query(By.css('mep-library-takeoff'));
        expect(libraryElement.componentInstance.isAutoFittingsEnabled).toBe(testCase.autoFittingsEnabled);
      });
    });

    [{ autoFittingsEnabled: false }, { autoFittingsEnabled: true }].forEach((testCase) => {
      it(`should render Custom Items with isAutoFittingsEnabled value (${testCase.autoFittingsEnabled}) in isAutoFittingsEnabled$ observable`, () => {
        (takeoffToolbarItemsServiceMock.isAutoFittingsEnabled as any).set(testCase.autoFittingsEnabled);
        createComponent();
        component.activePanel = TakeoffBottomPanelType.CustomItem;
        fixture.detectChanges();

        const customItemsElement = fixture.debugElement.query(By.css('mep-custom-items-takeoff-search'));
        expect(customItemsElement.componentInstance.isAutoFittingsEnabled).toBe(testCase.autoFittingsEnabled);
      });
    });
  });

  describe('onActiveToolbarItemChange', () => {
    [
      { toolbar: ToolbarOptions.Favorites, bottomPanelType: TakeoffBottomPanelType.Favorites },
      { toolbar: ToolbarOptions.AuditTrail, bottomPanelType: TakeoffBottomPanelType.AuditTrail },
      { toolbar: ToolbarOptions.CustomItem, bottomPanelType: TakeoffBottomPanelType.CustomItem },
      { toolbar: ToolbarOptions.Search, bottomPanelType: TakeoffBottomPanelType.Library },
      { toolbar: ToolbarOptions.Assemblies, bottomPanelType: TakeoffBottomPanelType.Assemblies },
      { toolbar: ToolbarOptions.EstimateAssemblies, bottomPanelType: TakeoffBottomPanelType.EstimateAssemblies },
      { toolbar: ToolbarOptions.HVAC, bottomPanelType: TakeoffBottomPanelType.HVAC },
      { toolbar: ToolbarOptions.Recommended, bottomPanelType: TakeoffBottomPanelType.Recommended },
      { toolbar: ToolbarOptions.Designations, bottomPanelType: TakeoffBottomPanelType.Designations },
    ].forEach((testCase) => {
      it('should emit onTakeoffToolbarMenuClicked with corresponding TakeoffBottomPanelType', () => {
        createComponent();

        const onTakeoffToolbarMenuClickedSpy = jest.spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
        component.onActiveToolbarItemChange(testCase.toolbar);

        expect(onTakeoffToolbarMenuClickedSpy).toHaveBeenCalledWith(testCase.bottomPanelType);
      });
    });
  });
});
