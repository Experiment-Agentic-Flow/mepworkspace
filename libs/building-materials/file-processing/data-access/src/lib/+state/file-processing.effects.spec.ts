import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable } from 'rxjs';

import * as FileProcessingActions from './file-processing.actions';
import { FileProcessingEffects } from './file-processing.effects';

describe('FileProcessingEffects', () => {
  let actions$: Observable<Action>;
  let effects: FileProcessingEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [FileProcessingEffects, provideMockActions(() => actions$), provideMockStore()],
    });

    effects = TestBed.inject(FileProcessingEffects);
  });

  describe('init$', () => {
    it('should dispatch loadFileProcessingSuccess on successful init', (done) => {
      actions$ = new Observable((observer) => {
        observer.next(FileProcessingActions.fileProcessingInit());
        observer.complete();
      });

      effects.init$.subscribe((action) => {
        expect(action).toEqual(FileProcessingActions.loadFileProcessingSuccess({ fileProcessing: [] }));
        done();
      });
    });

    it('should dispatch loadFileProcessingFailure and log error when actions$ stream errors', (done) => {
      const mockError = 'Test error';
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      actions$ = new Observable((observer) => {
        observer.error(mockError);
      });

      effects.init$.subscribe({
        next: (action) => {
          expect(consoleErrorSpy).toHaveBeenCalledWith('Error', mockError);
          expect(action).toEqual(FileProcessingActions.loadFileProcessingFailure({ error: mockError }));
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
