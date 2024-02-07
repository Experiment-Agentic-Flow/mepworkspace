import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { CustomItemsTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { FavoriteTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/favorites/feature';
import { HvacTakeoffComponent } from '@hcworkspace/hcui/takeoff/hvac/feature';
import { LibraryTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/library/feature';
import { TakeoffAuditTrailComponent } from '@hcworkspace/takeoff/estimate/feature';
import { EstimateLineItem, TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import {
  EstimateAssembliesGridComponent,
  EstimateAssembliesTakeoffContainerComponent,
} from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffBottomPanelComponent } from './takeoff-bottom-panel.component';
import { RecommendedTakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/recommended/feature';

describe('TakeoffBottomPanelComponent', () => {
  let component: TakeoffBottomPanelComponent;
  let fixture: ComponentFixture<TakeoffBottomPanelComponent>;

  beforeEach(async () => {
    const stateServiceStub: StateService = MockService(StateService, {
      selectedEstimateId$: of(''),
      selectedDrawing$: of(),
    });

    const coreTakeoffFacade = MockService(CoreTakeoffFacade, { activeTakeoff$: of({} as ActiveTakeoff) });

    await TestBed.configureTestingModule({
      declarations: [
        TakeoffBottomPanelComponent,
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
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('Library', () => {
    const queryLibraryTakeoffSearchComponent = () => {
      return fixture.debugElement
        .query(By.directive(LibraryTakeoffSearchComponent))
        .injector.get(LibraryTakeoffSearchComponent);
    };

    const setupFixture = () => {
      const stateService = TestBed.inject(StateService);
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Library;
      fixture.detectChanges();
    };

    [{ autoFittingsEnabled: false }, { autoFittingsEnabled: true }].forEach((testCase) => {
      it('should toggle automatic fittings on / off based on configuration', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as any);

        const stateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of({ id: 'drawing-id' } as Drawing);
        stateService.selectedEstimateId$ = of('estimate-id');

        stateService.featureAutomaticFittings$ = of(testCase.autoFittingsEnabled);

        setupFixture();

        const LibraryTakeoffSearchComponent = queryLibraryTakeoffSearchComponent();

        expect(LibraryTakeoffSearchComponent.isAutoFittingsEnabled).toEqual(testCase.autoFittingsEnabled);
      });
    });

    [
      { measureType: ItemMeasureType.Count, expectedValue: false },
      { measureType: ItemMeasureType.Length, expectedValue: true },
    ].forEach((testCase) => {
      it('should toggle automatic fittings on /off based on configuration', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as any);

        const stateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of({ id: 'drawing-id' } as Drawing);
        stateService.selectedEstimateId$ = of('estimate-id');
        stateService.featureAutomaticFittings$ = of(true);

        setupFixture();

        const LibraryTakeoffSearchComponent = queryLibraryTakeoffSearchComponent();

        expect(LibraryTakeoffSearchComponent.isAutoFittingsEnabled).toEqual(testCase.expectedValue);
      });
    });

    [
      { drawingId: 'estimate-id', expectedValue: false },
      { drawingId: 'drawing-id', expectedValue: true },
    ].forEach((testCase) => {
      it('should toggle automatic fittings on /off based on the selected drawing', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({ measureType: ItemMeasureType.Length } as any);

        const stateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of({ id: testCase.drawingId } as Drawing);
        stateService.selectedEstimateId$ = of('estimate-id');
        stateService.featureAutomaticFittings$ = of(true);

        setupFixture();

        const LibraryTakeoffSearchComponent = queryLibraryTakeoffSearchComponent();

        expect(LibraryTakeoffSearchComponent.isAutoFittingsEnabled).toEqual(testCase.expectedValue);
      });
    });
  });

  describe('Favorites', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Favorites;
      fixture.detectChanges();
    };

    it('should show favorite takeoff when the active tab is favorites', () => {
      setupFixture();

      const favorites = fixture.debugElement.query(By.directive(FavoriteTakeoffSearchComponent));
      expect(favorites).not.toBeNull();
    });

    [
      {
        autoFittingsEnabled: false,
        drawingId: 'a',
        estimateId: 'b',
        measureType: ItemMeasureType.Length,
        expected: false,
      },
      {
        autoFittingsEnabled: true,
        drawingId: 'a',
        estimateId: 'b',
        measureType: ItemMeasureType.Count,
        expected: false,
      },
      {
        autoFittingsEnabled: true,
        drawingId: 'a',
        estimateId: 'a',
        measureType: ItemMeasureType.Length,
        expected: false,
      },
      {
        autoFittingsEnabled: true,
        drawingId: 'a',
        estimateId: 'b',
        measureType: ItemMeasureType.Length,
        expected: true,
      },
    ].forEach((testCase) => {
      it('should toggle automatic fittings based on configuration', () => {
        const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        coreTakeoffFacade.activeTakeoff$ = of({ measureType: testCase.measureType } as any);

        const stateService = TestBed.inject(StateService);
        stateService.selectedDrawing$ = of({ id: testCase.drawingId } as Drawing);
        stateService.selectedEstimateId$ = of(testCase.estimateId);

        stateService.featureAutomaticFittings$ = of(testCase.autoFittingsEnabled);

        setupFixture();

        const favoriteComponent = fixture.debugElement
          .query(By.directive(FavoriteTakeoffSearchComponent))
          .injector.get(FavoriteTakeoffSearchComponent);

        expect(favoriteComponent.isAutoFittingsEnabled).toEqual(testCase.expected);
      });
    });
  });

  describe('Recommended Takeoff', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Recommended;
      fixture.detectChanges();
    };

    it('should show recommended takeoff when the active tab is Recommended', () => {
      setupFixture();

      const recommended = fixture.debugElement.query(By.directive(RecommendedTakeoffSearchComponent));
      expect(recommended).not.toBeNull();
    });
  });

  describe('Assemblies', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.Assemblies;
      fixture.detectChanges();
    };
    it('should show assembly takeoff when the active tab is assembly', () => {
      setupFixture();

      const assemblies = fixture.debugElement.query(By.directive(AssemblyTakeoffSearchComponent));
      expect(assemblies).not.toBeNull();
    });
  });

  describe('Custom Items', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.CustomItem;
      fixture.detectChanges();
    };
    it('should show custom item takeoff when the active tab is custom-items', () => {
      setupFixture();

      const customItems = fixture.debugElement.query(By.directive(CustomItemsTakeoffSearchComponent));
      expect(customItems).not.toBeNull();
    });
  });

  describe('Estimate Assemblies', () => {
    const setupFixture = () => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.EstimateAssemblies;
      fixture.detectChanges();
    };
    it('should show estimate assemblies takeoff when the active tab is estimateAssemblies', () => {
      setupFixture();

      const estimateAssemblies = fixture.debugElement.query(By.directive(EstimateAssembliesTakeoffContainerComponent));
      expect(estimateAssemblies).not.toBeNull();
    });
  });

  describe('Audit Trail', () => {
    let takeoffAuditTrailComponent: TakeoffAuditTrailComponent;
    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      component.activePanel = TakeoffBottomPanelType.AuditTrail;
      fixture.detectChanges();
      takeoffAuditTrailComponent = fixture.debugElement
        .query(By.directive(TakeoffAuditTrailComponent))
        .injector.get(TakeoffAuditTrailComponent);
    });

    it('should emit an event when duplicate item panel open status is changed from audit trail', () => {
      spyOn(component.duplicateItemPanelOpenChangeFromAuditTrail, 'emit');

      takeoffAuditTrailComponent.duplicateItemPanelOpenChange.emit();

      expect(component.duplicateItemPanelOpenChangeFromAuditTrail.emit).toHaveBeenCalled();
    });

    it('should set has graphical takeoff on audit trail grid', () => {
      expect(takeoffAuditTrailComponent.hasGraphicalTakeoff).toBeTruthy();
    });

    [
      { isOpen: false, lineItem: <EstimateLineItem>{ id: '12384' }, isAnnotationDetailsPanelVisible: false },
      { isOpen: true, lineItem: <EstimateLineItem>{ id: '987634' }, isAnnotationDetailsPanelVisible: false },
    ].forEach((testCase) => {
      it('should emit an event when annotation link snackbar open status is changed from audit trail', () => {
        fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        const linkAnnotationSpy = spyOn(component.linkAnnotationChanged, 'emit');
        component.onLinkChange(testCase);

        fixture.detectChanges();

        expect(linkAnnotationSpy).toHaveBeenCalledOnceWith(testCase);
      });
    });

    it('should emit selectItemIdFromAuditTrail event with the selected line item id on onSelectItemId', () => {
      const eventMock = <any>{
        id: '123456',
      };
      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const selectedItemIdSpy = spyOn(component.selectItemIdFromAuditTrail, 'emit');
      component.onSelectItemId(eventMock);

      fixture.detectChanges();

      expect(selectedItemIdSpy).toHaveBeenCalledWith(eventMock);
    });
  });

  describe('onLinkChange', () => {
    it('should emit linkAnnotationChanged event with the linkSnackBarDetails', () => {
      const linkSnackBarDetailsMock = <any>{
        isOpen: true,
        lineItemId: '1235678',
        isAnnotationDetailsPanelVisible: false,
      };

      fixture = TestBed.createComponent(TakeoffBottomPanelComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const linkAnnotationClickSpy = spyOn(component.linkAnnotationChanged, 'emit');
      component.onLinkChange(linkSnackBarDetailsMock);

      fixture.detectChanges();

      expect(linkAnnotationClickSpy).toHaveBeenCalledWith(linkSnackBarDetailsMock);
    });
  });
});
