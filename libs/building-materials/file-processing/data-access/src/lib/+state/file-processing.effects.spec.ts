import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jasmine-marbles';
import { Observable } from 'rxjs';

import * as FileProcessingActions from './file-processing.actions';
import { FileProcessingEffects } from './file-processing.effects';

describe('FileProcessingEffects', () => {
  let actions: Observable<Action>;
  let effects: FileProcessingEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [FileProcessingEffects, provideMockActions(() => actions), provideMockStore()],
    });

    effects = TestBed.inject(FileProcessingEffects);
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: FileProcessingActions.fileProcessingInit() });

      const expected = hot('-a-|', { a: FileProcessingActions.loadFileProcessingSuccess({ fileProcessing: [] }) });

      expect(effects.init$).toBeObservable(expected);
    });
  });
});
