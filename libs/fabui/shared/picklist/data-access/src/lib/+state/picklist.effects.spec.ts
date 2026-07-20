import { TestBed } from '@angular/core/testing';
import { Action } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, of, throwError } from 'rxjs';
import { take } from 'rxjs/operators';
import * as PickListActions from './picklist.actions';
import { PickListEffects } from './picklist.effects';
import { PickListService } from '../services/picklist.service';

describe('PickListEffects', () => {
  let actions$: ReplaySubject<Action>;
  let effects: PickListEffects;
  let pickListService: { getPickList: jest.Mock };

  beforeEach(() => {
    actions$ = new ReplaySubject<Action>(1);
    pickListService = {
      getPickList: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        PickListEffects,
        provideMockActions(() => actions$),
        { provide: PickListService, useValue: pickListService },
      ],
    });

    effects = TestBed.inject(PickListEffects);
  });

  it('should dispatch getPickListSuccess', (done) => {
    const response = { picklists: [{ name: 'Status', items: [{ label: 'Open', value: 'Open' }] }] };
    pickListService.getPickList.mockReturnValue(of(response));

    effects.getPickList$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(
        PickListActions.getPickListSuccess({
          picklist: response.picklists ?? [],
          response,
        })
      );
      done();
    });

    actions$.next(PickListActions.getPickList({ list: ['Status'] }));
  });

  it('should default picklist to empty array when response has no picklists', (done) => {
    const response = {} as any;
    pickListService.getPickList.mockReturnValue(of(response));

    effects.getPickList$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(
        PickListActions.getPickListSuccess({
          picklist: [],
          response,
        })
      );
      done();
    });

    actions$.next(PickListActions.getPickList({ list: ['Status'] }));
  });

  it('should dispatch getPickListFailure on error', (done) => {
    const error = { status: 500 };
    pickListService.getPickList.mockReturnValue(throwError(() => error));

    effects.getPickList$.pipe(take(1)).subscribe((action) => {
      expect(action).toEqual(PickListActions.getPickListFailure({ error }));
      done();
    });

    actions$.next(PickListActions.getPickList({ list: ['Status'] }));
  });
});
