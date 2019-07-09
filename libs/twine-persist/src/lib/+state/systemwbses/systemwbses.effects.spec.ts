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
import { SystemwbsService } from '../../systemwbses/services/systemwbs.service';
import { HttpClientModule } from '@angular/common/http';

describe('SystemwbsesEffects', () => {
  let actions: Observable<any>;
  let effects: SystemwbsesEffects;

  beforeEach(() => {
    const mockSystemwbsService = jasmine.createSpyObj('SystemwbsService', ['getAllSystemWbses']);
    mockSystemwbsService.getAllSystemWbses.and.returnValue(of([]));

    TestBed.configureTestingModule({
      imports: [HttpClientModule,NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        SystemwbsesEffects,
        DataPersistence,
        { provide: SystemwbsService, useValue: mockSystemwbsService },
        provideMockActions(() => actions)
      ]
    });

    effects = TestBed.get(SystemwbsesEffects);
  });

  describe('loadSystemwbses$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadSystemwbses() });
      expect(effects.loadSystemwbses$).toBeObservable(hot('-a-|', { a: new SystemwbsesLoaded([]) }));
    });
  });
});
