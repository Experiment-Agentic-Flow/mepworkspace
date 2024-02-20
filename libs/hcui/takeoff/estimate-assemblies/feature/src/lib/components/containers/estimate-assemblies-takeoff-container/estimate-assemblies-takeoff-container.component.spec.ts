import { AssemblyTakeoffPanelComponent } from './../../../../../../../assemblies/feature/src/lib/components/assembly-takeoff-panel/assembly-takeoff-panel.component';
// import { AssemblyTakeoffPanelComponent } from 'libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateAssembliesTakeoffContainerFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { EstimateAssembliesGridComponent } from '../../estimate-assemblies-grid/estimate-assemblies-grid.component';
import { EstimateAssembliesTakeoffContainerComponent } from './estimate-assemblies-takeoff-container.component';
import { By } from '@angular/platform-browser';

describe('EstimateAssembliesTakeoffContainerComponent', () => {
  let component: EstimateAssembliesTakeoffContainerComponent;
  let fixture: ComponentFixture<EstimateAssembliesTakeoffContainerComponent>;
  let estimateAssembliesTakeoffContainerFacade: EstimateAssembliesTakeoffContainerFacade;

  beforeEach(waitForAsync(() => {
    const initialState = {
      isDisplayTakeoffEstimateAssemblyPanel: false,
    };
    estimateAssembliesTakeoffContainerFacade = MockService(EstimateAssembliesTakeoffContainerFacade);
    estimateAssembliesTakeoffContainerFacade.isDisplayTakeoffEstimateAssemblyPanel$ = of(false);

    TestBed.configureTestingModule({
      declarations: [
        EstimateAssembliesTakeoffContainerComponent,
        MockComponent(EstimateAssembliesGridComponent),
        MockComponent(AssemblyTakeoffPanelComponent)
      ],
      providers: [],
    }).compileComponents();

    TestBed.overrideProvider(EstimateAssembliesTakeoffContainerFacade, { useFactory: () => estimateAssembliesTakeoffContainerFacade });

    fixture = TestBed.createComponent(EstimateAssembliesTakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onTakeoffContentSelected', () => {
    it('should call takeoffContentSelected from estimateAssembliesTakeoffFacade with selected estimate line item', () => {
      jest.spyOn(estimateAssembliesTakeoffContainerFacade, 'takeoffContentSelected');
      const estimateLineItem = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      component.onTakeoffContentSelected(estimateLineItem);
      expect(estimateAssembliesTakeoffContainerFacade.takeoffContentSelected).toHaveBeenCalledWith(estimateLineItem);
    });
  });

  // it('should display estimateAssembliesTakeoffPanel when isDisplayTakeoffEstimateAssemblyPanel is true', () => {
  //   estimateAssembliesTakeoffContainerFacade.isDisplayTakeoffEstimateAssemblyPanel$ = of(true);
  //   const fixture = TestBed.createComponent(EstimateAssembliesTakeoffContainerComponent);
  //   component = fixture.componentInstance;

  //   fixture.detectChanges();

  //   const estimateAssembliesTakeoffPanelComponent = fixture.debugElement
  //     .query(By.directive(EstimateAssembliesTakeoffPanelComponent))
  //     .injector.get(EstimateAssembliesTakeoffPanelComponent);

  //   expect(estimateAssembliesTakeoffPanelComponent).not.toBeNull();
  // });
});
