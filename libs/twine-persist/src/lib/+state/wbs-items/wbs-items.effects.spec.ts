import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { WbsItemsEffects } from './wbs-items.effects';
import { LoadWbsItems, WbsItemsLoaded } from './wbs-items.actions';
import { WbsService } from '../../wbses/services/wbs.service';

describe('WbsItemsEffects', () => {
  let actions: Observable<any>;
  let effects: WbsItemsEffects;

  beforeEach(() => {
    const serviceStub: WbsService = <any> {
      add() {}
    }

    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [WbsItemsEffects, DataPersistence, provideMockActions(() => actions),
        { provide: WbsService, useFactory: () => serviceStub },
      ]
    });

    effects = TestBed.get(WbsItemsEffects);
  });

  describe('loadWbsItems$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadWbsItems() });
      expect(effects.loadWbsItems$).toBeObservable(hot('-a-|', { a: new WbsItemsLoaded([]) }));
    });
  });
});
