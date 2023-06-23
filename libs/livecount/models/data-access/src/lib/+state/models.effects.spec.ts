import { Observable, of } from 'rxjs';
import { ModelsEffects } from './models.effects';
import { ModelsService } from '../services/models.service';
import { EffectsModule } from '@ngrx/effects';
import { TestBed } from '@angular/core/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ModelsActions from './models.actions';
import { hot } from 'jasmine-marbles';

describe(ModelsEffects.name, () => {
  let actions: Observable<any>;
  let effects: ModelsEffects;
  beforeEach(() => {
    const modelsServiceStub: ModelsService = <any>{
      loadModels() {},
    };
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions),
        { provide: ModelsService, useFactory: () => modelsServiceStub },
      ],
    });
    effects = TestBed.inject(ModelsEffects);
  });
  describe('loadModels$', () => {
    it('should work', () => {
      const serviceStub = TestBed.inject(ModelsService);
      spyOn(serviceStub, 'loadModels').and.returnValue(of([]) as any);
      actions = hot('-a|', { a: ModelsActions.loadModels({ payload: 'estimateId' }) });
      expect(effects.loadModels$).toBeObservable(hot('-a-|', { a: ModelsActions.modelsLoaded({ payload: [] }) }));
    });
  });
});
