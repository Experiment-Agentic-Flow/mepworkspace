import { estimateExportReducer } from './estimate-export.reducer';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { EstimateExportFacade } from './estimate-export.facade';
import { CloseoutState, initialCloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { ReadExportEstimateTemplate } from './estimate-export.actions';

interface TestSchema {
  closeouts: CloseoutState;
}

describe('EstimateExportFacade', () => {
  let facade: EstimateExportFacade;
  let store: Store<TestSchema>;

  beforeEach(() => {
    @NgModule({
      imports: [
        HttpClientTestingModule,
        StoreModule.forFeature('estimateExport', estimateExportReducer, {  initialState: initialCloseoutState  })
      ],
      providers: [
        EstimateExportFacade
      ]
    })
    class CustomFeatureModule {}

    @NgModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
    })
    class RootModule {}
    TestBed.configureTestingModule({ imports: [RootModule] });

    store = TestBed.inject(Store);
    facade = TestBed.inject(EstimateExportFacade);
  });

  it('exportEstimate() should dispatch ReadExportEstimateTemplate', () => {
    const spy = spyOn(store, 'dispatch');
    facade.exportEstimate(<any>{});
    expect(spy).toHaveBeenCalledWith(new ReadExportEstimateTemplate(<any>{}));
  });
});
