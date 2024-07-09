import { TypicalsFacade } from './typicals.facade';
import * as TypicalsActions from './typicals.actions';
import { Actions } from '@ngrx/effects';
import { ReplaySubject } from 'rxjs';

describe('Typicals Facade', () => {
  let facade: TypicalsFacade;
  let storeMock: { dispatch: jest.Mock };
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    storeMock = { dispatch: jest.fn() };

    actions$ = new ReplaySubject(1);
    const actionsStream = new Actions(actions$);

    facade = new TypicalsFacade(actionsStream, storeMock as any);
  });

  it('should dispatch createTypical action when createTypical is called', () => {
    const request = true;
    facade.createTypical(request);
    expect(storeMock.dispatch).toHaveBeenCalledWith(TypicalsActions.createTypical({ request }));
  });

  it('typicalCreateSuccess$ should emit values when typicalCreateSuccess action is dispatched', (done) => {
    facade.typicalCreateSuccess$.subscribe((action) => {
      expect(action).toEqual(TypicalsActions.typicalCreateSuccess({ response: true }));
      done();
    });

    actions$.next(TypicalsActions.typicalCreateSuccess({ response: true }));
  });
});
