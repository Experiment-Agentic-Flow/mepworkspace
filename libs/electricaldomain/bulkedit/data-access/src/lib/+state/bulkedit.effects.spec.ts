import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { firstValueFrom, Observable, of } from 'rxjs';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEffects } from './bulkedit.effects';
import { BulkEditService } from '../services/bulkedit-service';
import { ApplyResponseForMultipleProtectiveDevices, DisplayableDeviceCombination } from './bulkedit.models';

describe('BulkEditEffects', () => {
  let actions: Observable<Action>;
  let effects: BulkEditEffects;
  let bulkEditServiceMock: jest.Mocked<Pick<BulkEditService, 'batchApplyProtectiveDevices'>>;

  const createApplyResponse = (overrides: Partial<ApplyResponseForMultipleProtectiveDevices> = {}): ApplyResponseForMultipleProtectiveDevices => ({
    success: true,
    errors: [],
    eventIds: [],
    warningsByProtectiveDeviceId: {},
    errorsByProtectiveDeviceId: {},
    updatedProtectiveDeviceIds: [],
    failedProtectiveDeviceIds: [],
    ...overrides,
  });

  beforeEach(() => {
    jest.resetAllMocks();

    bulkEditServiceMock = {
      batchApplyProtectiveDevices: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        BulkEditEffects,
        provideMockActions(() => actions),
        provideMockStore(),
        { provide: BulkEditService, useValue: bulkEditServiceMock },
      ],
    });

    effects = TestBed.inject(BulkEditEffects);
  });
  
  it('should work', () => {
    actions = hot('-a-|', { a: BulkEditActions.initBulkEdit() });

    const expected = hot('-a-|', { a: BulkEditActions.loadBulkEditSuccess({ bulkEdit: [] }) });

    expect(effects.init$).toBeObservable(expected);
  });

  describe('batchApplyProtectiveDevices$', () => {
    const projectId = 'proj-1';
    const proposedStates: DisplayableDeviceCombination[] = [
      { ownerId: 'owner-1', locationId: 'loc-1', ocpd: null, rcd: null, afdd: null },
    ];

    it('should dispatch batchApplyProtectiveDevicesSuccess when service call succeeds', () => {
      // Arrange
      const response = createApplyResponse({ updatedProtectiveDeviceIds: ['id-1'] });
      bulkEditServiceMock.batchApplyProtectiveDevices.mockReturnValue(cold('-b|', { b: response }));
      actions = hot('-a-', { a: BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates }) });

      // Act & Assert
      const expected = hot('--b-', { b: BulkEditActions.batchApplyProtectiveDevicesSuccess({ response }) });
      expect(effects.batchApplyProtectiveDevices$).toBeObservable(expected);
    });

    it('should dispatch batchApplyProtectiveDevicesFailure when service call fails', () => {
      // Arrange
      const error = new Error('Network error');
      bulkEditServiceMock.batchApplyProtectiveDevices.mockReturnValue(cold('-#|', {}, error));
      actions = hot('-a-', { a: BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates }) });

      // Act & Assert
      const expected = hot('--b-', { b: BulkEditActions.batchApplyProtectiveDevicesFailure({ error }) });
      expect(effects.batchApplyProtectiveDevices$).toBeObservable(expected);
    });

    it('should use exhaustMap — ignore a second dispatch while first is in flight', () => {
      // Arrange
      const response = createApplyResponse();
      bulkEditServiceMock.batchApplyProtectiveDevices.mockReturnValue(cold('--b|', { b: response }));
      const applyAction = BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates });
      // Emit two actions before the first service call completes
      actions = hot('-aa-', { a: applyAction });

      // Act & Assert — only one success emitted (second action was ignored)
      const expected = hot('---b-', { b: BulkEditActions.batchApplyProtectiveDevicesSuccess({ response }) });
      expect(effects.batchApplyProtectiveDevices$).toBeObservable(expected);
    });

    it('should call batchApplyProtectiveDevices with the correct projectId and proposedStates', async () => {
      // Arrange
      const response = createApplyResponse();
      bulkEditServiceMock.batchApplyProtectiveDevices.mockReturnValue(of(response));
      actions = of(BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates }));

      // Act
      await firstValueFrom(effects.batchApplyProtectiveDevices$);

      // Assert
      expect(bulkEditServiceMock.batchApplyProtectiveDevices).toHaveBeenCalledWith(projectId, proposedStates);
    });
  });
});
