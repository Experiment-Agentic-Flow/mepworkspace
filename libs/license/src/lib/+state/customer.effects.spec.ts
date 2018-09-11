import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CustomerEffects } from './customer.effects';
import { LoadCustomer, CustomerLoaded } from './customer.actions';

describe('CustomerEffects', () => {
  let actions: Observable<any>;
  let effects: CustomerEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        CustomerEffects,
        DataPersistence,
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(CustomerEffects);
  });

  describe('loadCustomer$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadCustomer() });
      expect(effects.loadCustomer$).toBeObservable(
        hot('-a-|', { a: new CustomerLoaded([]) })
      );
    });
  });
});
