import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { SystemwbsesEffects } from './systemwbses.effects';
import { LoadSystemwbses, SystemwbsesLoaded } from './systemwbses.actions';
import { HttpClientModule } from '@angular/common/http';
import { WbsService } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from '../../config/services/twine-persist-config.service';

describe('SystemwbsesEffects', () => {
  let actions: Observable<any>;
  let effects: SystemwbsesEffects;

  //TODO: Fix this
  xdescribe('loadSystemwbses$', () => {
    beforeEach(() => {
      const serviceStub = jasmine.createSpyObj('WbsService', ['getAllSystemwbses']);
      serviceStub.getAllSystemwbses.and.returnValue(of([]));

      TestBed.configureTestingModule({
        imports: [HttpClientModule, NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
        providers: [
          SystemwbsesEffects,
          DataPersistence,
          { provide: WbsService, useValue: serviceStub },
          { provide: TwinePersistConfigService, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
          provideMockActions(() => actions)
        ]
      });

      effects = TestBed.get(SystemwbsesEffects);
    });

    it('should work', () => {
      actions = hot('-a-|', { a: new LoadSystemwbses() });
      expect(effects.loadSystemwbses$).toBeObservable(hot('-a-|', { a: new SystemwbsesLoaded([]) }));
    });
  });
});
