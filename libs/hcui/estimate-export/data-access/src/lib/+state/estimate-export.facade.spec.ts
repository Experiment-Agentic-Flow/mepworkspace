import { TestBed } from '@angular/core/testing';

import { Store } from '@ngrx/store';

import { EstimateExportFacade } from './estimate-export.facade';
import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { ReadExportEstimateTemplate } from './estimate-export.actions';
import { provideMockStore } from '@ngrx/store/testing';

interface TestSchema {
  closeouts: CloseoutState;
}

describe('EstimateExportFacade', () => {
  let facade: EstimateExportFacade;
  let store: Store<TestSchema>;

  const initialState = {
    selectedEstimate : null
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimateExportFacade,
        provideMockStore({initialState})
      ]
    })
    store = TestBed.inject(Store);
    facade = TestBed.inject(EstimateExportFacade);
  });

  it('exportEstimate() should dispatch ReadExportEstimateTemplate', () => {
    const spy = jest.spyOn(store, 'dispatch');
    facade.exportEstimate(<any>{});
    expect(spy).toHaveBeenCalledWith(ReadExportEstimateTemplate({selectedEstimate:<any>{}}));
  });
});
