import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { EstimateAssembliesTakeoffContainerFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { AssemblyDefinition } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of, Subject } from 'rxjs';
import { EstimateAssembliesGridComponent } from '../../estimate-assemblies-grid/estimate-assemblies-grid.component';
import { AssemblyTakeoffPanelComponent } from './../../../../../../../assemblies/feature/src/lib/components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { EstimateAssembliesTakeoffContainerComponent } from './estimate-assemblies-takeoff-container.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';

describe('EstimateAssembliesTakeoffContainerComponent', () => {
  let component: EstimateAssembliesTakeoffContainerComponent;
  let fixture: ComponentFixture<EstimateAssembliesTakeoffContainerComponent>;
  let estimateAssembliesTakeoffContainerFacade: EstimateAssembliesTakeoffContainerFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    estimateAssembliesTakeoffContainerFacade = MockService(EstimateAssembliesTakeoffContainerFacade);
    estimateAssembliesTakeoffContainerFacade.isDisplayTakeoffEstimateAssemblyPanel$ = of(false);
    coreTakeoffFacade = MockService(CoreTakeoffFacade, {
      takeoffFinished$: EMPTY,
    });
    await TestBed.configureTestingModule({
      declarations: [
        EstimateAssembliesTakeoffContainerComponent,
        MockComponent(EstimateAssembliesGridComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [{ provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    TestBed.overrideProvider(EstimateAssembliesTakeoffContainerFacade, {
      useFactory: () => estimateAssembliesTakeoffContainerFacade,
    });

    TestBed.overrideProvider(CoreTakeoffFacade, {
      useFactory: () => coreTakeoffFacade,
    });

    fixture = TestBed.createComponent(EstimateAssembliesTakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onTakeoffAssemblyClicked', () => {
    it('should call takeoffContentSelected from estimateAssembliesTakeoffFacade with selected assembly and put isTakeoffPanelVisible on true', () => {
      jest.spyOn(estimateAssembliesTakeoffContainerFacade, 'takeoffContentSelected');
      const assembly = { catalog: 'Custom', itemId: 'itemId' } as AssemblyDefinition;
      component.onTakeoffAssemblyClicked(assembly);
      expect(estimateAssembliesTakeoffContainerFacade.takeoffContentSelected).toHaveBeenCalledWith(assembly);
      expect(component.isTakeoffPanelVisible).toBeTruthy();
    });
  });

  describe('constructor', () => {
    it('should set isTakeoffPanelVisible to false when takeoffFinished$ emits', () => {
      const takeoffFinishedSubject = new Subject<void>();
      coreTakeoffFacade.takeoffFinished$ = takeoffFinishedSubject.asObservable();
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
