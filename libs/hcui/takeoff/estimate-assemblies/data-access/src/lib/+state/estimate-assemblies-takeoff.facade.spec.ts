import { TestBed } from '@angular/core/testing';
import { AssemblyDefinition } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import * as estimateAssembliesTakeoffContainerActions from './containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.actions';
import * as estimateAssembliesTakeoffActions from './estimate-assemblies-takeoff.actions';
import { EstimateAssembliesTakeoffFacade } from './estimate-assemblies-takeoff.facade';
import {
  EstimateAssembliesTakeoffPartialState,
  EstimateAssembliesTakeoffState,
} from './estimate-assemblies-takeoff.reducer';
import * as estimateAssembliesTakeoffSelectors from './estimate-assemblies-takeoff.selectors';
import { provideMockActions } from '@ngrx/effects/testing';
import { EstimateAssembliesTakeoffContainerFacade } from './containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.facade';

describe('EstimateAssembliesTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  const initialState: EstimateAssembliesTakeoffState = {
    isDisplayTakeoffEstimateAssembliesPanel: false,
  };

  let store: MockStore<EstimateAssembliesTakeoffPartialState>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        EstimateAssembliesTakeoffContainerFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
      ],
    });

    store = TestBed.inject(Store) as MockStore<EstimateAssembliesTakeoffPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(EstimateAssembliesTakeoffFacade);
    expect(subject).toBeTruthy();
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

  describe('loadEstimateAssemblies', () => {
    it('should dispatch the refreshEstimateAssemblies action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(EstimateAssembliesTakeoffFacade);
      subject.loadEstimateAssemblies();

      expect(dispatchSpy).toHaveBeenCalledWith(estimateAssembliesTakeoffActions.refreshEstimateAssemblies());
    });
  });

  describe('takeoffRecommendedEstimateAssembly', () => {
    it('should dispatch the recommendedContentSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(EstimateAssembliesTakeoffFacade);
      const content = { id: 'id', description: 'test' };
      const annotationGroup = { id: 'id', annotations: [] };

      subject.takeoffRecommendedEstimateAssembly(<any>content, <any>annotationGroup);

      expect(dispatchSpy).toHaveBeenCalledWith(
        estimateAssembliesTakeoffActions.recommendedContentSelected(<any>{ content, annotationGroup })
      );
    });
  });
});
