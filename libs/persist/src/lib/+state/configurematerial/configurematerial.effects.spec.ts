import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { ConfigureEffects } from './configurematerial.effects';

import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LoadConfigureMaterialByEstimate, ConfigureMaterialLoadedByEstimate } from './configurematerial.actions';

describe('ConfigureEffects', () => {
  let actions: Observable<any>;
  let effects: ConfigureEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        NxModule.forRoot(),
        StoreModule.forRoot({}),
        EffectsModule.forRoot([])
      ],
      providers: [
        ConfigureEffects,
        {provide: PersistConfigService, useValue: {}},
        DataPersistence,
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(ConfigureEffects);
  });

  // UT FIX TODO
  // describe('loadConfigure$', () => {
  //   it('should work', () => {
  //     actions = hot('-a-|', { a: new LoadConfigureMaterialByEstimate('1','123') });
  //     expect(effects.loadConfigure$).toBeObservable(
  //       hot('-a-|', { a: new ConfigureMaterialLoadedByEstimate([]) })
  //     );
  //   });
  // });
});
