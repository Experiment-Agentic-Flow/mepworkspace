import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { ImportScheduleEffects } from './import-schedule-effects';
import { BrowseClick, BrowseClickSuccess, ChangeDialogHeight, ChangeDialogHeightSuccess, ImportScheduleClick, ImportScheduleClickSuccess } from './import-schedule-actions';
import { ImportScheduleReturnCodes } from '../../models/import-schedule-return-codes';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { initialImportScheduleState } from './import-schedule-reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ApplyIdEffects', () => {
  let actions$: Observable<any>;
  let effects: ImportScheduleEffects;
  const backendService = <BackendService>{};
  backendService.browseClick = jest.fn(() => of('fileName.xlsx'));
  backendService.importScheduleClick = jest.fn(() => of('ok'));
  backendService.changeDialogHeight = jest.fn(() => of('ok'));

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ImportScheduleEffects,
        provideMockActions(() => actions$),
        {
          provide: BackendService,
          useValue: backendService,
        },
        provideMockStore({ initialState: initialImportScheduleState }),
      ],
    });

    effects = TestBed.inject(ImportScheduleEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should dispatch ChangeDialogHeightSuccess action on successful ChangeDialogHeight action', () => {
    actions$ = of(ChangeDialogHeight({ height: 100 }));
    const spy = jest.spyOn(backendService, 'changeDialogHeight');
    effects.changeDialogHeight$.subscribe((res) => {
      expect(res).toEqual(ChangeDialogHeightSuccess({ response: 'ok' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch BrowseClickSucces action on successful BrowseClick action', () => {
    actions$ = of(BrowseClick());
    const spy = jest.spyOn(backendService, 'browseClick');
    effects.browseClick$.subscribe((res) => {
      expect(res).toEqual(BrowseClickSuccess({ response: 'fileName.xlsx' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch ImportScheduleClickSuccess action on successful ImportScheduleClick action', () => {
    actions$ = of(ImportScheduleClick({scheduleName: 'test'}));
    const spy = jest.spyOn(backendService, 'importScheduleClick');
    effects.importScheduleClick$.subscribe((res) => {
      expect(res).toEqual(ImportScheduleClickSuccess ({ response: 'ok'}));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
