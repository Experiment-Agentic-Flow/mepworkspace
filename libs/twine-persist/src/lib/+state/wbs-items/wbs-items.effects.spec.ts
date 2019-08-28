import { TestBed, async } from '@angular/core/testing';
import { HttpClientModule } from "@angular/common/http"
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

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
      imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [WbsItemsEffects, DataPersistence, provideMockActions(() => actions),
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
    });

    effects = TestBed.get(WbsItemsEffects);
  });

  // TODO: Make it pass
  xdescribe('loadWbsItems$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadWbsItems() });
      expect(effects.loadWbsItems$).toBeObservable(hot('-a-|', { a: new WbsItemsLoaded([]) }));
    });
  });
});
