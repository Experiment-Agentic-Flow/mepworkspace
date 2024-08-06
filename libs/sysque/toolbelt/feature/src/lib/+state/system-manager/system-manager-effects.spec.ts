/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Observable, of } from 'rxjs';
import { SystemManagerEffects } from './system-manager-effects';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import {
  BrowseClick,
  BrowseClickSuccess,
  GetReturnCodeAfterExport,
  GetReturnCodeAfterExportSuccess,
  GetVisibleInvisibleSystems,
  GetVisibleInvisibleSystemsSuccess,
  onSystemManagerItemClickAction,
  onSystemManagerItemClickActionSuccess,
} from './system-manager-actions';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';

describe('SystemManagerEffects', () => {
  let actions$: Observable<any>;
  let effects: SystemManagerEffects;
  const backendService = <BackendService>{};
  backendService.getVisibleInvisibleSystems = jest.fn();
  backendService.onExportButtonClicked = jest.fn();
  backendService.browseClick = jest.fn();
  backendService.onSystemManagerItemClick = jest.fn();
  
  beforeEach(() => {
    if (!(window as any).DotNetRequest) {
      (window as any).DotNetRequest = function (message: any) {
        console.log('Mock DotNetRequest handler called with message:', message);
      };
    }
    
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SystemManagerEffects,
        provideMockActions(() => actions$),
        { provide: BackendService, use: backendService },
        provideMockStore(),
      ],
    });

    effects = TestBed.inject(SystemManagerEffects);
  });

  it('should get visible and invisible systems', () => {
    const data: SystemInfo[] = [];
    actions$ = of(GetVisibleInvisibleSystems());
    const spy = jest.spyOn(backendService, 'getVisibleInvisibleSystems').mockReturnValue(of(data));
    effects.getVisibleInvisibleSystems$.subscribe((result) => {
      expect(result).toEqual(
        GetVisibleInvisibleSystemsSuccess({ visibleInvisibleSystems: result.visibleInvisibleSystems })
      );
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should get the return code after export button was clicked', () => {
    const selectedSystems = ['test', 'test1', 'test2'];
    actions$ = of(GetReturnCodeAfterExport({ selectedSystems }));
    const spy = jest
      .spyOn(backendService, 'onExportButtonClicked')
      .mockReturnValue(of(SystemManagerExportReturnCodes.Success));
    effects.onExportButtonClicked$.subscribe((result) => {
      expect(result).toEqual(GetReturnCodeAfterExportSuccess({ returnCodeExport: result.returnCodeExport }));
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

  it('should dispatch onSystemManagerItemClickActionSuccess after the dialog is opened', () => {
    actions$ = of(onSystemManagerItemClickAction({ route: 'abc', width: 100, height: 100 }));
    const spy = jest.spyOn(backendService, 'onSystemManagerItemClick');

    effects.onSystemManagerItemClickAction$.subscribe((res) => {
      expect(res).toEqual(of(onSystemManagerItemClickActionSuccess()));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
