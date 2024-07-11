import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateAssembliesTakeoffContainerFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimateAssembliesGridComponent } from '../../estimate-assemblies-grid/estimate-assemblies-grid.component';
import { AssemblyTakeoffPanelComponent } from './../../../../../../../assemblies/feature/src/lib/components/assembly-takeoff-panel/assembly-takeoff-panel.component';
import { EstimateAssembliesTakeoffContainerComponent } from './estimate-assemblies-takeoff-container.component';

describe('EstimateAssembliesTakeoffContainerComponent', () => {
  let component: EstimateAssembliesTakeoffContainerComponent;
  let fixture: ComponentFixture<EstimateAssembliesTakeoffContainerComponent>;
  let estimateAssembliesTakeoffContainerFacade: EstimateAssembliesTakeoffContainerFacade;

  beforeEach(async () => {
    estimateAssembliesTakeoffContainerFacade = MockService(EstimateAssembliesTakeoffContainerFacade);
    estimateAssembliesTakeoffContainerFacade.isDisplayTakeoffEstimateAssemblyPanel$ = of(false);

    await TestBed.configureTestingModule({
      declarations: [
        EstimateAssembliesTakeoffContainerComponent,
        MockComponent(EstimateAssembliesGridComponent),
        MockComponent(AssemblyTakeoffPanelComponent),
      ],
      providers: [],
    }).compileComponents();

    TestBed.overrideProvider(EstimateAssembliesTakeoffContainerFacade, {
      useFactory: () => estimateAssembliesTakeoffContainerFacade,
    });

    fixture = TestBed.createComponent(EstimateAssembliesTakeoffContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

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
});
