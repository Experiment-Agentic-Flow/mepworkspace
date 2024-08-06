/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { ImportScheduleEffects } from './import-schedule-effects';
import {
  BrowseClick,
  BrowseClickSuccess,
  ChangeDialogHeight,
  ChangeDialogHeightSuccess,
  ImportScheduleClick,
  ImportScheduleClickSuccess,
} from './import-schedule-actions';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { initialImportScheduleState } from './import-schedule-reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import { CallsService } from '../../../../../utils/src/lib/backend-calls/calls-backend-service';

describe('ImportScheduleEffects', () => {
  let actions$: Observable<any>;
  let effects: ImportScheduleEffects;
  const service = <CallsService>{};
  const backendService = <BackendService>{};
  backendService.browseClick = jest.fn(() => of('fileName.xlsx'));
  backendService.importScheduleClick = jest.fn(() => of('ok'));

  service.onWindowResize = jest.fn(() => of(undefined));

  beforeEach(() => {
    if (!(window as any).DotNetRequest) {
      (window as any).DotNetRequest = function (message: any) {
        console.log('Mock DotNetRequest handler called with message:', message);
      };
    }
    
    TestBed.configureTestingModule({
      providers: [
        ImportScheduleEffects,
        provideMockActions(() => actions$),
        { provide: BackendService,useValue: backendService,},
        { provide: CallsService, use: service },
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
    const spy = jest.spyOn(service, 'onWindowResize');
    effects.changeDialogHeight$.subscribe((res) => {
      expect(res).toEqual(ChangeDialogHeightSuccess({ response: 'OK' }));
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
    actions$ = of(ImportScheduleClick({ scheduleName: 'test' }));
    const spy = jest.spyOn(backendService, 'importScheduleClick');
    effects.importScheduleClick$.subscribe((res) => {
      expect(res).toEqual(ImportScheduleClickSuccess({ response: 'ok' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
