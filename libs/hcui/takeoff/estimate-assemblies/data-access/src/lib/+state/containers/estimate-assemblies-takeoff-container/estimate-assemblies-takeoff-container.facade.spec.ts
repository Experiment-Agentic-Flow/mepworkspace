import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EstimateAssembliesTakeoffContainerFacade } from './estimate-assemblies-takeoff-container.facade';
import * as estimateAssembliesTakeoffContainerActions from './estimate-assemblies-takeoff-container.actions';
import { Store } from '@ngrx/store';
import { EstimateAssembliesTakeoffPartialState } from '../../estimate-assemblies-takeoff.reducer';
import { AssemblyDefinition } from '@hcworkspace/hcui/takeoff/assemblies/model';

describe('EstimateAssembliesTakeoffContainerFacade', () => {
  let store: MockStore<EstimateAssembliesTakeoffPartialState>;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      imports: [],
      providers: [EstimateAssembliesTakeoffContainerFacade, provideMockStore({})],
    });

    store = TestBed.inject(Store) as MockStore<EstimateAssembliesTakeoffPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('takeoffContentSelected', () => {
    it('should dispatch the assemblySelectedForTakeoff action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const assemblyData = { catalog: 'Custom', itemId: 'itemId' };
      const subject = TestBed.inject(EstimateAssembliesTakeoffContainerFacade);
      subject.takeoffContentSelected(assemblyData);

      expect(dispatchSpy).toHaveBeenCalledWith(
        estimateAssembliesTakeoffContainerActions.assemblySelectedForTakeoff({ assemblyData })
      );
    });
  });
});
