import { HttpErrorResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { ReplaySubject } from 'rxjs';
import { AssembliesService } from '../../services/assemblies.service';
import * as AiDesignationsActions from './ai-designations.actions';
import { AiDesignationsEffects } from './ai-designations.effects';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('AiDesignationsEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AiDesignationsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AssembliesService, useFactory: () => MockService(AssembliesService) },
      ],
    });
  });

  describe('getAISchedules$', () => {
    it('should dispatch getAISchedulesSuccess action when AI schedules are successfully retrieved', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AiDesignationsEffects);
      const mockAiSchedules = [{ id: '1', name: 'Schedule 1' }, { id: '2', name: 'Schedule 2' }];
      
      const response = cold('a', { a: mockAiSchedules });
      const serviceSpy = jest.spyOn(serviceStub, 'getAISchedules').mockReturnValue(response);
      
      actions$ = hot('-a', {
        a: AiDesignationsActions.getAISchedules({ drawingId: 'drawing123' }),
      }) as any;

      expect(subject.getAISchedules$).toSatisfyOnFlush(() => {
        expect(subject.getAISchedules$).toBeObservable(
          hot('-a', { a: AiDesignationsActions.getAISchedulesSuccess({ aiSchedules: <any>mockAiSchedules }) })
        );
        expect(serviceSpy).toHaveBeenCalledWith('drawing123');
      });
    });

    it('should handle errors when retrieving AI schedules', () => {
      const serviceStub = TestBed.inject(AssembliesService);
      const subject = TestBed.inject(AiDesignationsEffects);
      const errorResponse = new HttpErrorResponse({
        error: 'Server error',
        status: 500,
        statusText: 'Internal Server Error',
      });
      
      const response = cold('#', null, errorResponse);
      jest.spyOn(serviceStub, 'getAISchedules').mockReturnValue(response);
      
      actions$ = hot('-a', {
        a: AiDesignationsActions.getAISchedules({ drawingId: 'drawing123' }),
      }) as any;

      // This effect doesn't have explicit error handling, so it will complete with error
      expect(subject.getAISchedules$).toSatisfyOnFlush(() => {
        expect(subject.getAISchedules$).toBeObservable(
          cold('#', null, errorResponse)
        );
      });
    });
  });
});
