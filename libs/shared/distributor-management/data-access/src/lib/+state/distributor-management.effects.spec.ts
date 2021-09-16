import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { DistributorManagementEffects } from './distributor-management.effects';
import * as DistributorManagementActions from './distributor-management.actions';

describe('DistributorManagementEffects', () => {
  let actions: Observable<any>;
  let effects: DistributorManagementEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [DistributorManagementEffects, DataPersistence, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.get(DistributorManagementEffects);
  });

  describe('loadDistributorManagement$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: DistributorManagementActions.loadDistributorManagement() });

      const expected = hot('-a-|', {
        a: DistributorManagementActions.loadDistributorManagementSuccess({ distributorManagement: [] }),
      });

      expect(effects.loadDistributorManagement$).toBeObservable(expected);
    });
  });
});
