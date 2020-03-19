import { TestBed, async } from '@angular/core/testing';

import { Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { ModalEffects } from './modal.effects';
import { LoadModal, ModalLoaded } from './modal.actions';

describe('ModalEffects', () => {
  let actions: Observable<any>;
  let effects: ModalEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [ModalEffects, DataPersistence, provideMockActions(() => actions)]
    });

    effects = TestBed.get(ModalEffects);
  });

  describe('loadModal$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: new LoadModal() });
      expect(effects.loadModal$).toBeObservable(hot('-a-|', { a: new ModalLoaded([]) }));
    });
  });
});
