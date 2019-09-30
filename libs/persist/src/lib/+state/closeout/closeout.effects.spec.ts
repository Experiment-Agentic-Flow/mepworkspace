import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot } from '@nrwl/nx/testing';

import { CloseoutEffects } from './closeout.effects';
import { ToastService } from '@hcworkspace/utils-common';
import { CloseoutService } from './services/closeout.service';
import { LaborLoaded, LoadLabor } from './closeout.actions';

describe('CloseoutEffects', () => {
  let actions: Observable<any>;
  let effects: CloseoutEffects;
  let closeoutServiceStub: CloseoutService;



  closeoutServiceStub = <any>{
    getAllLaborTotals() {
      return of();
    },
    getLabor() {},
    getColumns() {
      return of();
    }
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CloseoutEffects,
        DataPersistence,
        { provide: ToastService, useFactory: () => {}},
        { provide: CloseoutService, useValue: closeoutServiceStub },
        provideMockActions(() => actions)]
    });

    effects = TestBed.get(CloseoutEffects);
  });

  describe('loadCloseout$', () => {
    it('should work', () => {
      const closeoutService = TestBed.get(CloseoutService);
      spyOn(closeoutService, 'getLabor').and.returnValue(of({ id: 'mock' }));

      actions = hot('-a-|', { a: new LoadLabor() });
      expect(effects.loadLabor$).toBeObservable(hot('-a-|', { a: new LaborLoaded(<any>{id: 'mock'}) }));
    });
  });
});
