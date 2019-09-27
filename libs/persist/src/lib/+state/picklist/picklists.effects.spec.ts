import { State } from '@ngrx/store';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';

import { PicklistsEffects } from './picklists.effects';
import { LoadPicklists, PicklistsLoaded } from './picklists.actions';
import { ItemService } from '../../item/services/item.service';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { LoggerConfigService } from '@hcworkspace/logger';
 
describe('PicklistsEffects', () => {
  let actions: Observable<any>;
  let state: any;
  let effects: PicklistsEffects;

  beforeEach(() => {
    const itemServiceStub: ItemService = <any> {
      getEstimateSystemSetupForEstimate(id: string) {}
    }
    TestBed.configureTestingModule({
      imports: [
        NxModule.forRoot(), 
        StoreModule.forRoot({}), 
        EffectsModule.forRoot([]),
        HttpClientTestingModule
      ],
      providers: [
        {provide: ItemService, useFactory: () => itemServiceStub},
        { provide: PersistConfigService, useValue: {} },
        { provide: LoggerConfigService, useValue: {}},
        PicklistsEffects, 
        DataPersistence, 
        provideMockActions(() => actions)]
    });

    effects = TestBed.get(PicklistsEffects);
  });

  describe('loadPicklists$', () => {
    xit('should work', () => {

      state = { estimates: {selectedId: 'AAA'}};

      const itemService = TestBed.get(ItemService);

      const loadResponse = cold('a', { a: [{id: 'systemId'}]  });
      spyOn(itemService, 'getEstimateSystemSetupForEstimate').and.returnValue(loadResponse);

      actions = hot('-a-|', { a: new LoadPicklists() });
      expect(effects.loadPicklists$).toBeObservable(hot('-a-|', { a: new PicklistsLoaded([<any>{id: 'systemId'}  ]  ) }));
    });
  });
});
