import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateAssembliesTakeoffContainerFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { EstimateAssembliesGridComponent } from '../../estimate-assemblies-grid/estimate-assemblies-grid.component';
import { AssemblyTakeoffPanelComponent } from './../../../../../../../assemblies/feature/src/lib/components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { EstimateAssembliesTakeoffContainerComponent } from './estimate-assemblies-takeoff-container.component';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';

describe('EstimateAssembliesTakeoffContainerComponent', () => {
  let component: EstimateAssembliesTakeoffContainerComponent;
  let fixture: ComponentFixture<EstimateAssembliesTakeoffContainerComponent>;
  let estimateAssembliesTakeoffContainerFacade: EstimateAssembliesTakeoffContainerFacade;
  let CoreTakeoffApi: CoreTakeoffApi;

  beforeEach(async () => {
    estimateAssembliesTakeoffContainerFacade = MockService(EstimateAssembliesTakeoffContainerFacade);
    estimateAssembliesTakeoffContainerFacade.isDisplayTakeoffEstimateAssemblyPanel$ = of(false);
    CoreTakeoffApi = MockService(CoreTakeoffApi, {
      takeoffFinished$: EMPTY,
    });
    await TestBed.configureTestingModule({
      declarations: [
        EstimateAssembliesTakeoffContainerComponent,
        MockComponent(EstimateAssembliesGridComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [{ provide: CoreTakeoffApi, useValue: CoreTakeoffApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    TestBed.overrideProvider(EstimateAssembliesTakeoffContainerFacade, {
      useFactory: () => estimateAssembliesTakeoffContainerFacade,
    });

    TestBed.overrideProvider(CoreTakeoffApi, {
      useFactory: () => CoreTakeoffApi,
    });

    fixture = TestBed.createComponent(EstimateAssembliesTakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onTakeoffContentSelected', () => {
    it('should call takeoffContentSelected from estimateAssembliesTakeoffFacade with selected estimate line item and put isTakeoffPanelVisible on true', () => {
      jest.spyOn(estimateAssembliesTakeoffContainerFacade, 'takeoffContentSelected');
      const estimateLineItem = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      component.onTakeoffContentSelected(estimateLineItem);
      expect(estimateAssembliesTakeoffContainerFacade.takeoffContentSelected).toHaveBeenCalledWith(estimateLineItem);
      expect(component.isTakeoffPanelVisible).toBeTruthy();
    });
  });

  describe('constructor', () => {
    it('should set isTakeoffPanelVisible to false when takeoffFinished$ emits', () => {
      const takeoffFinishedSubject = new Subject<void>();
      CoreTakeoffApi.takeoffFinished$ = takeoffFinishedSubject.asObservable();
      fixture = TestBed.createComponent(EstimateAssembliesTakeoffContainerComponent);
      component = fixture.componentInstance;
      component.isTakeoffPanelVisible = true;
      fixture.detectChanges();

      takeoffFinishedSubject.next();
      fixture.detectChanges();
      expect(component.isTakeoffPanelVisible).toBeFalsy();
    });
  });
});
