import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssemblyTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { FavoriteTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { LibraryTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/library/feature';
import { TakeoffAuditTrailComponent, TakeoffToolbarItemsService } from '@hcworkspace/takeoff/estimate/feature';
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
import { TakeoffContainerSwitcherComponent } from '../takeoff-container-switcher/takeoff-container-switcher.component';
import { TakeoffContainerType } from '@hcworkspace/takeoff/estimate/model';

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
        MockComponent(TakeoffContainerSwitcherComponent),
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
    });
  });

  it('should emit selectItemIdFromAuditTrail event with the selected line item id on onSelectItemId', () => {
    const expectedId = '123456';
    fixture = TestBed.createComponent(TakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedItemIdSpy = jest.spyOn(component.selectItemIdFromAuditTrail, 'emit');
    component.onSelectItemId(expectedId);

    fixture.detectChanges();

    expect(selectedItemIdSpy).toHaveBeenCalledWith(expectedId);
  });

  describe('onActiveToolbarItemChange', () => {
    [
      { toolbar: ToolbarOptions.Favorites, containerType: TakeoffContainerType.Favorites },
      { toolbar: ToolbarOptions.AuditTrail, containerType: TakeoffContainerType.AuditTrail },
      { toolbar: ToolbarOptions.CustomItem, containerType: TakeoffContainerType.CustomItem },
      { toolbar: ToolbarOptions.Search, containerType: TakeoffContainerType.Library },
      { toolbar: ToolbarOptions.Assemblies, containerType: TakeoffContainerType.Assemblies },
      { toolbar: ToolbarOptions.EstimateAssemblies, containerType: TakeoffContainerType.EstimateAssemblies },
      { toolbar: ToolbarOptions.HVAC, containerType: TakeoffContainerType.HVAC },
      { toolbar: ToolbarOptions.Recommended, containerType: TakeoffContainerType.Recommended },
      { toolbar: ToolbarOptions.Designations, containerType: TakeoffContainerType.Designations },
    ].forEach((testCase) => {
      it('should emit onTakeoffToolbarMenuClicked with corresponding TakeoffContainerType', () => {
        createComponent();

        const onTakeoffToolbarMenuClickedSpy = jest.spyOn(component.onTakeoffToolbarMenuClicked, 'emit');
        component.onActiveToolbarItemChange(testCase.toolbar);

        expect(onTakeoffToolbarMenuClickedSpy).toHaveBeenCalledWith(testCase.containerType);
      });
    });
  });

  describe('onToggleCollapseButton', () => {
    [true, false].forEach((isCollapsed) => {
      it(`should emit toggleCollapseButton with ${isCollapsed} when called with ${isCollapsed}`, () => {
        createComponent();

        // Set up spy on the output
        const toggleCollapseButtonSpy = jest.spyOn(component.toggleCollapseButton, 'emit');

        // Call the method with the test value
        component.onToggleCollapseButton(isCollapsed);

        // Verify the output was emitted with the correct value
        expect(toggleCollapseButtonSpy).toHaveBeenCalledWith(isCollapsed);
        expect(toggleCollapseButtonSpy).toHaveBeenCalledTimes(1);
      });
    });
  });
});
