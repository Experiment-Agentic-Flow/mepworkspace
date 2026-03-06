import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';

import * as FileGenerationActions from './file-generation.actions';
import { FileGenerationEffects } from './file-generation.effects';

describe('FileGenerationEffects', () => {
  let actions$: Observable<Action>;
  let effects: FileGenerationEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [FileGenerationEffects, provideMockActions(() => actions$), provideMockStore()],
    });

    effects = TestBed.inject(FileGenerationEffects);
  });

  describe('init$', () => {
    it('should dispatch loadFileGenerationSuccess on successful init', (done) => {
      actions$ = new Observable((observer) => {
        observer.next(FileGenerationActions.fileGenerationInit());
        observer.complete();
      });

      effects.init$.subscribe((action) => {
        expect(action).toEqual(FileGenerationActions.loadFileGenerationSuccess({ fileGeneration: [] }));
        done();
      });
    });

    it('should dispatch loadFileGenerationFailure and log error when actions$ stream errors', (done) => {
      const mockError = 'Test error';
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      actions$ = new Observable((observer) => {
        observer.error(mockError);
      });

      effects.init$.subscribe({
        next: (action) => {
          expect(consoleErrorSpy).toHaveBeenCalledWith('Error', mockError);
          expect(action).toEqual(FileGenerationActions.loadFileGenerationFailure({ error: mockError }));
          consoleErrorSpy.mockRestore();
          done();
        },
        error: (error) => {
          consoleErrorSpy.mockRestore();
          done.fail('Should not error, should catch and dispatch failure action');
        },
      });
    });
  });
});
