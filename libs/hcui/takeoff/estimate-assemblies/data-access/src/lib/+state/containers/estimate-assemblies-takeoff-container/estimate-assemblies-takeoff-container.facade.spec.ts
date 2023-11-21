import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EstimateAssembliesTakeoffContainerFacade } from './estimate-assemblies-takeoff-container.facade';
import * as estimateAssembliesTakeoffContainerActions from './estimate-assemblies-takeoff-container.actions';
import { Store } from '@ngrx/store';
import { EstimateAssembliesTakeoffPartialState } from '../../estimate-assemblies-takeoff.reducer';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';

describe('EstimateAssembliesTakeoffContainerFacade', () => {
  let store: MockStore<EstimateAssembliesTakeoffPartialState>;
  
  beforeEach(() => {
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
    it('should dispatch the contentSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const content = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      const subject = TestBed.inject(EstimateAssembliesTakeoffContainerFacade);
      subject.takeoffContentSelected(content);

      expect(dispatchSpy).toHaveBeenCalledWith(estimateAssembliesTakeoffContainerActions.contentSelected({ content }));
    });
  });
});
