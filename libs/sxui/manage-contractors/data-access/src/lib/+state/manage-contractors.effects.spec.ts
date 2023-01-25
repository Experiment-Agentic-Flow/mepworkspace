import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as ManageContractorsActions from './manage-contractors.actions';
import { ManageContractorsEffects } from './manage-contractors.effects';

describe('ManageContractorsEffects', () => {
  let actions: Observable<Action>;
  let effects: ManageContractorsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [ManageContractorsEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(ManageContractorsEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: ManageContractorsActions.initManageContractors() });

      const expected = hot('-a-|', {
        a: ManageContractorsActions.loadManageContractorsSuccess({ manageContractors: [] }),
      });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
