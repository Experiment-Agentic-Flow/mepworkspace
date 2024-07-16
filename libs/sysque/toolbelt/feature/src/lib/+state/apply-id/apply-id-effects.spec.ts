/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { Observable, of } from 'rxjs';
import { ApplyIdEffects } from './apply-id-effects';
import {
  ValidateSelection,
  ValidateSelectionSuccess,
  ApplyIdClick,
  ApplyIdClickSuccess,
  ChangeDialogDimensions,
  ChangeDialogDimensionsSuccess,
  ClosePopupAction,
  ClosePopupActionSuccess,
} from './apply-id-actions';
import { ApplyConduitIdReturnCodes } from '../../models/apply-id-return-codes';
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';
import { initialState } from '../tool-belt.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ApplyIdEffects', () => {
  let actions$: Observable<any>;
  let effects: ApplyIdEffects;
  const backendService = <BackendService>{};
  backendService.validateSelection = jest.fn(() => of(ApplyConduitIdReturnCodes.ValidSelection));
  backendService.applyButtonClick = jest.fn(() => of(ApplyConduitIdReturnCodes.Success));
  backendService.changeDialogDimensions = jest.fn(() => of('ok'));
  backendService.sendClosePopupAction = jest.fn();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplyIdEffects,
        provideMockActions(() => actions$),
        {
          provide: BackendService,
          useValue: backendService,
        },
        provideMockStore({ initialState }),
      ],
    });

    effects = TestBed.inject(ApplyIdEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  it('should dispatch ValidateSelectionSuccess action on successful ValidateSelection action', () => {
    actions$ = of(ValidateSelection());
    const spy = jest.spyOn(backendService, 'validateSelection');
    effects.validateSelection$.subscribe((res) => {
      expect(res).toEqual(ValidateSelectionSuccess({ response: ApplyConduitIdReturnCodes.ValidSelection }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch ApplyIdClickSuccess action on successful ApplyIdClick action', () => {
    actions$ = of(ApplyIdClick({ id: '123' }));
    const spy = jest.spyOn(backendService, 'applyButtonClick');
    effects.applyButtonClick$.subscribe((res) => {
      expect(res).toEqual(ApplyIdClickSuccess({ response: 'ok' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch ChangeDialogDimensionsSuccess action on successful ChangeDialogDimensions action', () => {
    actions$ = of(ChangeDialogDimensions({ width: 100, height: 100 }));
    const spy = jest.spyOn(backendService, 'changeDialogDimensions');
    effects.changeDialogDimensions$.subscribe((res) => {
      expect(res).toEqual(ChangeDialogDimensionsSuccess({ response: 'ok' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  it('should dispatch ClosePopupActionSuccess action on successful SendClosePopupAction action', () => {
    // Arrange
    actions$ = of(ClosePopupAction());

    const spy = jest.spyOn(backendService, 'sendClosePopupAction');

    // Act
    effects.closePopupAction$.subscribe((res) => {
      // Assert
      expect(res).toEqual(ClosePopupActionSuccess({ response: 'OK' }));
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });
});
