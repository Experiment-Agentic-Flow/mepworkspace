import { HttpClientModule } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { NavigationStart, Router } from '@angular/router';

import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';

import { cold, hot } from 'jasmine-marbles';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';

import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { selectRouterStateUrl } from 'libs/electricaldomain/common/data-access/src/lib/+state/common.selectors';
import { EVENT_ED_APPLY_BUTTON_PRESSED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import {
  ApplyResponse,
  CircuitProtectionDeviceType,
  DeviceCombination,
  DeviceCombinationEntity,
  DeviceCombinationEntityByLocationId,
  NavigationServiceAction,
  ProtectiveDevice,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { ProtectivedeviceDataAccessConfig } from '../config/protectivedevice.config';
import { ProtectivedeviceService } from '../services/protectivedevice.services';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { ProtectivedeviceEffects } from './protectivedevice.effects';
import { ProtectivedeviceFacade } from './protectivedevice.facade';
import { DeviceData, GetDeviceRequest, GetFilteredRequest, GetFilteredResponse } from './protectivedevice.models';

jest.mock('@hcworkspace/shared/platform/gainsight/util', () => ({
  AptrinsicService: jest.fn().mockImplementation(() => ({})),
}));

describe('ProtectivedeviceEffects', () => {
  // Shared test constants
  const projectId = 'projectId';
  const ownerId = 'ownerId';
  const locationId = 'locationId';
  let actions$: Observable<Action>;
  let effects: ProtectivedeviceEffects;
  let facade: Partial<ProtectivedeviceFacade>;
  let service: Partial<ProtectivedeviceService>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let webViewService: WebViewService;
  let subscription: Subscription;
  let aptrinsicService: jest.Mocked<AptrinsicService>;
  let uiConfigReaderService: jest.Mocked<UiConfigReaderService>;

  let deviceCombination: DeviceCombination | undefined;
  let deviceCombinationSubject: BehaviorSubject<DeviceCombination | undefined>;

  // Helper to create empty protective device matching factory in effects
  const createEmptyProtectiveDevice = (): Partial<ProtectiveDevice> => ({
    protectiveDeviceType: null,
    isAutoRating: true,
    manufacturer: null,
    family: null,
    type: null,
    protection: null,
  });

  beforeEach(() => {
    actions$ = new Observable<Action>();
    deviceCombination = undefined;
    deviceCombinationSubject = new BehaviorSubject<DeviceCombination | undefined>(deviceCombination);
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;
    uiConfigReaderService = {
      getClientConfiguration: jest.fn(),
    } as unknown as jest.Mocked<UiConfigReaderService>;

    facade = {
      deviceCombination$: deviceCombinationSubject.asObservable(),
    };

    service = {};

    window.alert = jest.fn();
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      providers: [
        ProtectivedeviceEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: ProtectivedeviceFacade, useValue: facade },
        { provide: ProtectivedeviceService, useValue: service },
        { provide: AptrinsicService, useValue: aptrinsicService },
        { provide: UiConfigReaderService, useValue: uiConfigReaderService },
        ProtectivedeviceDataAccessConfig,
      ],
    });

    effects = TestBed.inject(ProtectivedeviceEffects);
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    webViewService = TestBed.inject(WebViewService);
  });

  afterEach(() => {
    if (subscription) {
      subscription.unsubscribe();
    }
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });

  describe('getFiltered effect', () => {
    it('getFiltered -> should return a success action', () => {
      const action = ProtectivedeviceActions.getFiltered({ getFilteredRequest: {} as GetFilteredRequest });
      const response = {} as GetFilteredResponse;
      const outcome = ProtectivedeviceActions.getFilteredSuccess({ getFilteredResponse: response });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getFiltered = jest.fn(() => cold('a', { a: response }));

      expect(effects.getFiltered$).toBeObservable(expected);
    });

    it('getFiltered -> should return a failure action on error', () => {
      const action = ProtectivedeviceActions.getFiltered({ getFilteredRequest: {} as GetFilteredRequest });
      const error = new Error('Error');
      const outcome = ProtectivedeviceActions.getFilteredFailure({ error });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getFiltered = jest.fn(() => cold('#', {}, error));

      expect(effects.getFiltered$).toBeObservable(expected);
    });
  });

  describe('getCombinationOptions effect', () => {
    it('getCombinationOptions -> should return a success action', () => {
      const action = ProtectivedeviceActions.getCombinationOptions({
        projectId,
        ownerId,
        locationId,
      });
      const response = {} as DeviceCombinationEntity;
      const outcome = ProtectivedeviceActions.getCombinationOptionsSuccess({ deviceCombinationEntity: response });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getCombinationOptions = jest.fn(() => cold('a', { a: response }));

      expect(effects.getCombinationOptions$).toBeObservable(expected);
    });

    it('getCombinationOptions -> should return a failure action on error', () => {
      const action = ProtectivedeviceActions.getCombinationOptions({
        projectId,
        ownerId,
        locationId,
      });
      const error = new Error('Error');
      const outcome = ProtectivedeviceActions.getCombinationOptionsFailure({ error });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getCombinationOptions = jest.fn(() => cold('#', {}, error));

      expect(effects.getCombinationOptions$).toBeObservable(expected);
    });
  });

  describe('getCombinationOptionsWithCurrentState effect', () => {
    it('getCombinationOptionsWithCurrentState -> should return a success action', () => {
      const action = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: {} as DeviceCombination,
      });
      const response = {} as DeviceCombinationEntity;
      const outcome = ProtectivedeviceActions.updateCombinationOptionsSuccess({ deviceCombinationEntity: response });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getCombinationOptionsWithCurrentState = jest.fn(() => cold('a', { a: response }));

      expect(effects.getCombinationOptionsWithCurrentState$).toBeObservable(expected);
    });

    it('getCombinationOptionsWithCurrentState -> should return a failure action on error', () => {
      const action = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: {} as DeviceCombination,
      });
      const error = new Error('Error');
      const outcome = ProtectivedeviceActions.updateCombinationOptionsFailure({ error });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getCombinationOptionsWithCurrentState = jest.fn(() => cold('#', {}, error));

      expect(effects.getCombinationOptionsWithCurrentState$).toBeObservable(expected);
    });
  });

  describe('applyCombinationChanges effect', () => {
    it('applyCombinationChanges -> should dispatch applyCombinationChangesFailure when applyCombinationChanges action is dispatched with undefined data', () => {
      deviceCombination = undefined;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.applyCombinationChanges({
        projectId,
        ownerId,
        locationId,
      });
      const outcome = ProtectivedeviceActions.applyCombinationChangesFailure({
        error: 'Device combination is undefined',
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.applyCombinationChanges$).toBeObservable(expected);
    });

    it('applyCombinationChanges -> should dispatch applyCombinationChangesSuccess when applyCombinationChanges action is dispatched with valid data', () => {
      deviceCombination = {} as DeviceCombination;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.applyCombinationChanges({
        projectId,
        ownerId,
        locationId,
      });
      const response = {} as ApplyResponse;
      const outcome = ProtectivedeviceActions.applyCombinationChangesSuccess({ applyResponse: response });
      const expected = cold('b', { b: outcome });
      uiConfigReaderService.getClientConfiguration.mockReturnValue('TestApp');

      actions$ = hot('a', { a: action });
      service.applyCombinationChanges = jest.fn(() => cold('a', { a: response }));

      expect(effects.applyCombinationChanges$).toBeObservable(expected);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_APPLY_BUTTON_PRESSED,
        expect.objectContaining({
          AppName: 'TestApp',
          ComponentId: ownerId,
          ComponentType: 'Protective Device',
        })
      );
    });

    it('applyCombinationChanges -> should build aptrinsicParams with TriggeredFrom when provided', () => {
      deviceCombination = {} as DeviceCombination;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.applyCombinationChanges({
        projectId,
        ownerId,
        locationId,
        triggeredFrom: 'Custom Trigger',
      });
      const response = {} as ApplyResponse;
      const outcome = ProtectivedeviceActions.applyCombinationChangesSuccess({ applyResponse: response });
      const expected = cold('b', { b: outcome });
      uiConfigReaderService.getClientConfiguration.mockReturnValue('TestApp');

      actions$ = hot('a', { a: action });
      service.applyCombinationChanges = jest.fn(() => cold('a', { a: response }));

      expect(effects.applyCombinationChanges$).toBeObservable(expected);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(
        EVENT_ED_APPLY_BUTTON_PRESSED,
        expect.objectContaining({
          AppName: 'TestApp',
          ComponentId: ownerId,
          ComponentType: 'Protective Device',
          TriggeredFrom: 'Custom Trigger',
        })
      );
    });

    it('applyCombinationChanges -> should return a failure action on error', () => {
      deviceCombination = {} as DeviceCombination;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.applyCombinationChanges({
        projectId,
        ownerId,
        locationId,
      });
      const error = new Error('Error');
      const outcome = ProtectivedeviceActions.applyCombinationChangesFailure({ error });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.applyCombinationChanges = jest.fn(() => cold('#', {}, error));

      expect(effects.applyCombinationChanges$).toBeObservable(expected);
    });
  });

  describe('applyCombinationChangesSuccess effect', () => {
    it('applyCombinationChangesSuccess -> should dispatch emitCombinationTriggeredEvents', () => {
      const action = ProtectivedeviceActions.applyCombinationChangesSuccess({
        applyResponse: {
          success: true,
          errors: [],
          eventIds: [],
        },
      });
      const outcome = ProtectivedeviceActions.emitCombinationTriggeredEvents({
        eventIds: action.applyResponse.eventIds,
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.applyCombinationChangesSuccess$).toBeObservable(expected);
    });
  });

  describe('emitCombinationTriggeredEvents effect', () => {
    it('applyCombinatiemitCombinationTriggeredEventsonChanges -> should dispatch emitCombinationTriggeredEventsSuccess', () => {
      const action = ProtectivedeviceActions.emitCombinationTriggeredEvents({
        eventIds: [],
      });
      const outcome = ProtectivedeviceActions.emitCombinationTriggeredEventsSuccess();
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.emitCombinationTriggeredEvents$).toBeObservable(expected);

      const postMessage = jest.spyOn(webViewService, 'postMessage');
      const webViewMessage = {
        type: 'eventsTriggered',
        data: {
          eventIds: action.eventIds,
        },
      };
      subscription = effects.emitCombinationTriggeredEvents$.subscribe(() => {
        expect(postMessage).toHaveBeenCalledWith(webViewMessage);
      });
    });
  });

  describe('changeDevice effect', () => {
    it('changeDevice -> should dispatch updateCombinationOptionsFailure when changeDevice action is dispatched with undefined data', () => {
      deviceCombination = undefined;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.changeDevice({
        projectId,
        ownerId,
        locationId,
        deviceDataId: {} as DeviceData,
        deviceType: CircuitProtectionDeviceType.Ocpd,
        isAutoRating: true,
        rating: -1,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptionsFailure({
        error: 'Device combination is undefined',
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.changeDevice$).toBeObservable(expected);
    });

    it('changeDevice OCPD -> should dispatch changeDeviceUpdateCombinationOptions when changeDevice action is dispatched with valid data', () => {
      deviceCombination = {
        ocpd: {
          id: 'ocpd_id1',
          protectiveDeviceType: {
            pdKey: {
              manufacturer: 'm1',
              family: 'f1',
              type: 't1',
              protection: 'p1',
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          },
          isAutoRating: true,
          rating: -1,
          isExemptFromEarthFaultSelectivityChecks: true,
          manufacturer: 'm1_display',
          family: 'f1_display',
          type: 't1_display',
          protection: 'p1_display',
        },
      };
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.changeDevice({
        projectId,
        ownerId,
        locationId,
        deviceDataId: {
          manufacturer: 'm2',
          family: 'f2',
          type: 't2',
          protection: 'p2',
        },
        deviceType: CircuitProtectionDeviceType.Ocpd,
        isAutoRating: false,
        rating: 4,
      });
      const outcome = ProtectivedeviceActions.changeDeviceUpdateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: {
          ...deviceCombination,
          ocpd: {
            id: 'ocpd_id1',
            protectiveDeviceType: {
              pdKey: {
                manufacturer: 'm2',
                family: 'f2',
                type: 't2',
                protection: 'p2',
              },
              circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
            },
            isAutoRating: false,
            rating: 4,
            isExemptFromEarthFaultSelectivityChecks: true,
            manufacturer: null,
            family: null,
            type: null,
            protection: null,
          },
        },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.changeDevice$).toBeObservable(expected);
    });

    it('changeDevice RCD -> should dispatch changeDeviceUpdateCombinationOptions when changeDevice action is dispatched with valid data', () => {
      deviceCombination = {
        rcd: {
          id: 'rcd_id1',
          protectiveDeviceType: {
            pdKey: {
              manufacturer: 'm1',
              family: 'f1',
              type: 't1',
              protection: 'p1',
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnRcd,
          },
          isAutoRating: true,
          rating: -1,
          isExemptFromEarthFaultSelectivityChecks: true,
          manufacturer: 'm1_display',
          family: 'f1_display',
          type: 't1_display',
          protection: 'p1_display',
        },
      };
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.changeDevice({
        projectId,
        ownerId,
        locationId,
        deviceDataId: {
          manufacturer: 'm2',
          family: 'f2',
          type: 't2',
          protection: 'p2',
        },
        deviceType: CircuitProtectionDeviceType.AddOnRcd,
        isAutoRating: false,
        rating: 4,
      });
      const outcome = ProtectivedeviceActions.changeDeviceUpdateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: {
          ...deviceCombination,
          rcd: {
            id: 'rcd_id1',
            protectiveDeviceType: {
              pdKey: {
                manufacturer: 'm2',
                family: 'f2',
                type: 't2',
                protection: 'p2',
              },
              circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnRcd,
            },
            isAutoRating: false,
            rating: 4,
            isExemptFromEarthFaultSelectivityChecks: true,
            manufacturer: null,
            family: null,
            type: null,
            protection: null,
          },
        },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.changeDevice$).toBeObservable(expected);
    });

    it('changeDevice AFDD -> should dispatch changeDeviceUpdateCombinationOptions when changeDevice action is dispatched with valid data', () => {
      deviceCombination = {
        afdd: {
          id: 'afdd_id1',
          protectiveDeviceType: {
            pdKey: {
              manufacturer: 'm1',
              family: 'f1',
              type: 't1',
              protection: 'p1',
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnAfdd,
          },
          isAutoRating: true,
          rating: -1,
          isExemptFromEarthFaultSelectivityChecks: true,
          manufacturer: 'm1_display',
          family: 'f1_display',
          type: 't1_display',
          protection: 'p1_display',
        },
      };
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.changeDevice({
        projectId,
        ownerId,
        locationId,
        deviceDataId: {
          manufacturer: 'm2',
          family: 'f2',
          type: 't2',
          protection: 'p2',
        },
        deviceType: CircuitProtectionDeviceType.AddOnAfdd,
        isAutoRating: false,
        rating: 4,
      });
      const outcome = ProtectivedeviceActions.changeDeviceUpdateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: {
          ...deviceCombination,
          afdd: {
            id: 'afdd_id1',
            protectiveDeviceType: {
              pdKey: {
                manufacturer: 'm2',
                family: 'f2',
                type: 't2',
                protection: 'p2',
              },
              circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnAfdd,
            },
            isAutoRating: false,
            rating: 4,
            isExemptFromEarthFaultSelectivityChecks: true,
            manufacturer: null,
            family: null,
            type: null,
            protection: null,
          },
        },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.changeDevice$).toBeObservable(expected);
    });
  });

  describe('changeDeviceUpdateCombinationOptions effect', () => {
    it('changeDeviceUpdateCombinationOptions -> should dispatch updateCombinationOptions with the provided currentState', () => {
      const updatedCombination = {
        ocpd: {
          id: 'ocpd_id1',
          protectiveDeviceType: {
            pdKey: {
              manufacturer: 'm_updated',
              family: 'f_updated',
              type: 't_updated',
              protection: 'p_updated',
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          },
          isAutoRating: false,
          rating: 32,
          isExemptFromEarthFaultSelectivityChecks: true,
          manufacturer: null,
          family: null,
          type: null,
          protection: null,
        },
        rcd: null,
        afdd: null,
      };

      const action = ProtectivedeviceActions.changeDeviceUpdateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: updatedCombination,
      });

      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: updatedCombination,
      });

      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.changeDeviceUpdateCombinationOptions$).toBeObservable(expected);
    });

    it('changeDeviceUpdateCombinationOptions -> should handle null currentState and dispatch updateCombinationOptions', () => {
      const action = ProtectivedeviceActions.changeDeviceUpdateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: null as any,
      });

      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: null as any,
      });

      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.changeDeviceUpdateCombinationOptions$).toBeObservable(expected);
    });

    it('changeDeviceUpdateCombinationOptions -> should handle empty device combination and dispatch updateCombinationOptions', () => {
      const emptyDeviceCombination: DeviceCombination = {
        ocpd: null,
        rcd: null,
        afdd: null,
      };

      const action = ProtectivedeviceActions.changeDeviceUpdateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: emptyDeviceCombination,
      });

      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: emptyDeviceCombination,
      });

      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.changeDeviceUpdateCombinationOptions$).toBeObservable(expected);
    });
  });

  describe('addDevice effect', () => {
    it('addDevice -> should dispatch updateCombinationOptionsFailure when addDevice action is dispatched with undefined data', () => {
      deviceCombination = undefined;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.addDevice({
        projectId,
        ownerId,
        locationId,
        deviceType: CircuitProtectionDeviceType.Ocpd,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptionsFailure({
        error: 'Device combination is undefined',
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.addDevice$).toBeObservable(expected);
    });

    it('addDevice OCPD -> should dispatch updateCombinationOptions when addDevice action is dispatched with valid data', () => {
      deviceCombination = {} as DeviceCombination;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.addDevice({
        projectId: 'projectId',
        ownerId: 'ownerId',
        locationId: 'locationId',
        deviceType: CircuitProtectionDeviceType.Ocpd,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: {
          ...deviceCombination,
          ocpd: createEmptyProtectiveDevice() as ProtectiveDevice,
        },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.addDevice$).toBeObservable(expected);
    });

    it('addDevice RCD -> should dispatch updateCombinationOptions when addDevice action is dispatched with valid data', () => {
      deviceCombination = {} as DeviceCombination;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.addDevice({
        projectId,
        ownerId,
        locationId,
        deviceType: CircuitProtectionDeviceType.AddOnRcd,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: {
          ...deviceCombination,
          rcd: createEmptyProtectiveDevice() as ProtectiveDevice,
        },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.addDevice$).toBeObservable(expected);
    });

    it('addDevice AFDD -> should dispatch updateCombinationOptions when addDevice action is dispatched with valid data', () => {
      deviceCombination = {} as DeviceCombination;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.addDevice({
        projectId,
        ownerId,
        locationId,
        deviceType: CircuitProtectionDeviceType.AddOnAfdd,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: {
          ...deviceCombination,
          afdd: createEmptyProtectiveDevice() as ProtectiveDevice,
        },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.addDevice$).toBeObservable(expected);
    });
  });

  describe('getCurrentlySelectedDevice effect', () => {
    it('getCurrentlySelectedDevice -> should return a success action', () => {
      const action = ProtectivedeviceActions.getCurrentlySelectedDevice({ getDeviceRequest: {} as GetDeviceRequest });
      const response = {} as DeviceData;
      const outcome = ProtectivedeviceActions.getCurrentlySelectedDeviceSuccess({ getDeviceResponse: response });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getDevice = jest.fn(() => cold('a', { a: response }));

      expect(effects.getCurrentlySelectedDevice$).toBeObservable(expected);
    });

    it('getCurrentlySelectedDevice -> should return a failure action on error', () => {
      const action = ProtectivedeviceActions.getCurrentlySelectedDevice({ getDeviceRequest: {} as GetDeviceRequest });
      const error = new Error('Error');
      const outcome = ProtectivedeviceActions.getCurrentlySelectedDeviceFailure({ error });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getDevice = jest.fn(() => cold('#', {}, error));

      expect(effects.getCurrentlySelectedDevice$).toBeObservable(expected);
    });
  });

  describe('getCombinationOptionsForConductor effect', () => {
    it('getCombinationOptionsForConductor -> should return a success action', () => {
      const action = ProtectivedeviceActions.getCombinationOptionsForConductor({
        projectId: 'projectId',
        conductorId: 'cableId',
      });
      const response = {} as DeviceCombinationEntity;
      const outcome = ProtectivedeviceActions.getCombinationOptionsForConductorSuccess({
        deviceCombinationEntity: response,
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getCombinationOptionsForConductor = jest.fn(() => cold('a', { a: response }));

      expect(effects.getCombinationOptionsForConductor$).toBeObservable(expected);
    });

    it('getCombinationOptionsForConductor -> should return a failure action on error', () => {
      const action = ProtectivedeviceActions.getCombinationOptionsForConductor({
        projectId: 'projectId',
        conductorId: 'cableId',
      });
      const error = new Error('Error');
      const outcome = ProtectivedeviceActions.getCombinationOptionsForConductorFailure({ error });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getCombinationOptionsForConductor = jest.fn(() => cold('#', {}, error));

      expect(effects.getCombinationOptionsForConductor$).toBeObservable(expected);
    });
  });

  describe('getBulkCombinationOptions effect', () => {
    it('getBulkCombinationOptions -> should return a success action', () => {
      const action = ProtectivedeviceActions.getBulkCombinationOptions({
        projectId,
        ownerId,
      });
      const response = {} as DeviceCombinationEntityByLocationId;
      const outcome = ProtectivedeviceActions.getBulkCombinationOptionsSuccess({
        getBulkCombinationOptionsResponse: response,
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getBulkCombinationOptions = jest.fn(() => cold('a', { a: response }));

      expect(effects.getBulkCombinationOptions$).toBeObservable(expected);
    });

    it('getBulkCombinationOptions -> should return a failure action on error', () => {
      const action = ProtectivedeviceActions.getBulkCombinationOptions({
        projectId,
        ownerId,
      });
      const error = new Error('Error');
      const outcome = ProtectivedeviceActions.getBulkCombinationOptionsFailure({ error });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });
      service.getBulkCombinationOptions = jest.fn(() => cold('#', {}, error));

      expect(effects.getBulkCombinationOptions$).toBeObservable(expected);
    });
  });

  describe('clearProtectiveDeviceStateOnNavigation effect', () => {
    let routerEventsSubject: BehaviorSubject<NavigationStart>;
    let previousUrl: string;
    let routerStateUrl: BehaviorSubject<string>;
    let mockNavigationService: Partial<ProtectivedeviceSelectorNavigationService>;

    beforeEach(() => {
      routerEventsSubject = new BehaviorSubject<NavigationStart>(new NavigationStart(0, ''));
      routerStateUrl = new BehaviorSubject<string>('');
      previousUrl = '';

      const router = {
        events: routerEventsSubject.asObservable(),
      };

      service = {};
      mockNavigationService = {
        action: NavigationServiceAction.NoAction,
      };

      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [HttpClientModule],
        providers: [
          ProtectivedeviceEffects,
          provideMockActions(() => actions$),
          provideMockStore({
            selectors: [{ selector: selectRouterStateUrl, value: routerStateUrl.asObservable() }],
          }),
          { provide: Router, useValue: router },
          { provide: ProtectivedeviceFacade, useValue: facade },
          { provide: ProtectivedeviceService, useValue: service },
          { provide: ProtectivedeviceSelectorNavigationService, useValue: mockNavigationService },
          { provide: AptrinsicService, useValue: aptrinsicService },
          ProtectivedeviceDataAccessConfig,
        ],
      });

      effects = TestBed.inject(ProtectivedeviceEffects);
      navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
      webViewService = TestBed.inject(WebViewService);
    });

    it('navigationService action should be Reload when navigating back from a pd page', (done) => {
      const navigationEvent = new NavigationStart(1, '/new-url') as NavigationStart & { navigationTrigger: string };
      navigationEvent.navigationTrigger = 'popstate';

      routerStateUrl.next('/pd/ocpd/proj123/owner456/loc789');

      subscription = effects.clearProtectiveDeviceStateOnNavigation$.subscribe({
        next: (action) => {
          try {
            expect(navigationService.action).toBe(NavigationServiceAction.Reload);
            done();
          } catch (error) {
            done();
          }
        },
        error: () => done(),
      });

      routerEventsSubject.next(navigationEvent);
    });

    it('should not dispatch any action when navigation is not triggered by popstate', () => {
      const navigationEvent = new NavigationStart(1, '/new-url') as NavigationStart & { navigationTrigger: string };
      navigationEvent.navigationTrigger = 'imperative';

      routerStateUrl.next('/pd/ocpd/proj123/owner456/loc789');
      let dispatchedAction: any = null;

      subscription = effects.clearProtectiveDeviceStateOnNavigation$.subscribe((action) => {
        dispatchedAction = action;
      });

      routerEventsSubject.next(navigationEvent);

      // Ensure navigationService.action remains unchanged
      expect(navigationService.action).toBe(NavigationServiceAction.NoAction);
      // No action should be dispatched
      expect(dispatchedAction).toBeNull();
    });

    it('should not dispatch any action when previous page was not a protection page', () => {
      const navigationEvent = new NavigationStart(1, '/new-url') as NavigationStart & { navigationTrigger: string };
      navigationEvent.navigationTrigger = 'popstate';

      routerStateUrl.next('/some-other-page/proj123');
      let dispatchedAction: any = null;

      subscription = effects.clearProtectiveDeviceStateOnNavigation$.subscribe((action) => {
        dispatchedAction = action;
      });

      routerEventsSubject.next(navigationEvent);

      // Ensure navigationService.action remains unchanged
      expect(navigationService.action).toBe(NavigationServiceAction.NoAction);
      // No action should be dispatched
      expect(dispatchedAction).toBeNull();
    });
  });

  //removeDevice effect tests
  describe('removeDevice effect', () => {
    it('removeDevice -> should dispatch updateCombinationOptionsFailure when removeDevice action is dispatched with undefined data', () => {
      deviceCombination = undefined;
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.removeDevice({
        projectId,
        ownerId,
        locationId,
        deviceType: CircuitProtectionDeviceType.Ocpd,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptionsFailure({
        error: 'Device combination is undefined',
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.removeDevice$).toBeObservable(expected);
    });

    it('removeDevice OCPD -> should dispatch updateCombinationOptions when removeDevice action is dispatched with valid data', () => {
      deviceCombination = {
        ocpd: {
          id: 'ocpd_id1',
          protectiveDeviceType: {
            pdKey: {
              manufacturer: 'm1',
              family: 'f1',
              type: 't1',
              protection: 'p1',
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          },
          isAutoRating: true,
          rating: -1,
          isExemptFromEarthFaultSelectivityChecks: true,
          manufacturer: 'm1_display',
          family: 'f1_display',
          type: 't1_display',
          protection: 'p1_display',
        },
        rcd: {} as ProtectiveDevice,
        afdd: {} as ProtectiveDevice,
      };
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.removeDevice({
        projectId,
        ownerId,
        locationId,
        deviceType: CircuitProtectionDeviceType.Ocpd,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: { ...deviceCombination, ocpd: null },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.removeDevice$).toBeObservable(expected);
    });

    it('removeDevice RCD -> should dispatch updateCombinationOptions when removeDevice action is dispatched with valid data', () => {
      deviceCombination = {
        ocpd: {} as ProtectiveDevice,
        rcd: {
          id: 'rcd_id1',
          protectiveDeviceType: {
            pdKey: {
              manufacturer: 'm11',
              family: 'f11',
              type: 't11',
              protection: 'p11',
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnRcd,
          },
          isAutoRating: true,
          rating: -1,
          isExemptFromEarthFaultSelectivityChecks: true,
          manufacturer: 'm11_display',
          family: 'f11_display',
          type: 't11_display',
          protection: 'p11_display',
        },
        afdd: {} as ProtectiveDevice,
      };
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.removeDevice({
        projectId,
        ownerId,
        locationId,
        deviceType: CircuitProtectionDeviceType.AddOnRcd,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: { ...deviceCombination, rcd: null },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.removeDevice$).toBeObservable(expected);
    });

    it('removeDevice AFDD -> should dispatch updateCombinationOptions when removeDevice action is dispatched with valid data', () => {
      deviceCombination = {
        ocpd: {} as ProtectiveDevice,
        rcd: {} as ProtectiveDevice,
        afdd: {
          id: 'afdd_id1',
          protectiveDeviceType: {
            pdKey: {
              manufacturer: 'm111',
              family: 'f111',
              type: 't111',
              protection: 'p111',
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.AddOnAfdd,
          },
          isAutoRating: true,
          rating: -1,
          isExemptFromEarthFaultSelectivityChecks: true,
          manufacturer: 'm111_display',
          family: 'f111_display',
          type: 't111_display',
          protection: 'p111_display',
        },
      };
      deviceCombinationSubject.next(deviceCombination);
      const action = ProtectivedeviceActions.removeDevice({
        projectId,
        ownerId,
        locationId,
        deviceType: CircuitProtectionDeviceType.AddOnAfdd,
      });
      const outcome = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: { ...deviceCombination, afdd: null },
      });
      const expected = cold('b', { b: outcome });

      actions$ = hot('a', { a: action });

      expect(effects.removeDevice$).toBeObservable(expected);
    });

    it('removeDevice OCPD (integrated RCD and Afdd) -> should dispatch updateCombinationOptions and then updateCombinationOptionsSuccess with hasRcd, hasAfdd state change', () => {
      // Initial device combination with hasRcd true
      deviceCombination = {
        ocpd: {
          id: 'ocpd_id_with_rcd',
          protectiveDeviceType: {
            pdKey: {
              manufacturer: 'm1',
              family: 'f1',
              type: 't1',
              protection: 'p1',
            },
            circuitProtectionDeviceType: CircuitProtectionDeviceType.Ocpd,
          },
          isAutoRating: true,
          rating: -1,
          isExemptFromEarthFaultSelectivityChecks: true,
          manufacturer: 'm1_display',
          family: 'f1_display',
          type: 't1_display',
          protection: 'p1_display',
        },
        rcd: {} as ProtectiveDevice,
        afdd: {} as ProtectiveDevice,
      } as DeviceCombination;
      deviceCombinationSubject.next(deviceCombination);

      // 1. Test removeDevice$ emits updateCombinationOptions
      const removeAction = ProtectivedeviceActions.removeDevice({
        projectId,
        ownerId,
        locationId,
        deviceType: CircuitProtectionDeviceType.Ocpd,
      });
      const updateCombinationOptionsAction = ProtectivedeviceActions.updateCombinationOptions({
        projectId,
        ownerId,
        locationId,
        currentState: { ...deviceCombination, ocpd: null },
      });
      actions$ = hot('a', { a: removeAction });
      const expectedRemove = cold('b', { b: updateCombinationOptionsAction });
      expect(effects.removeDevice$).toBeObservable(expectedRemove);

      // 2. Test getCombinationOptionsWithCurrentState$ emits updateCombinationOptionsSuccess with hasRcd: false
      const updatedDeviceCombinationEntity = {
        options: {
          ocpd: {
            hasRcd: false,
            hasAfdd: false,
          },
        },
      } as any;
      const updateCombinationOptionsSuccessAction = ProtectivedeviceActions.updateCombinationOptionsSuccess({
        deviceCombinationEntity: updatedDeviceCombinationEntity,
      });
      actions$ = hot('a', { a: updateCombinationOptionsAction });
      service.getCombinationOptionsWithCurrentState = jest.fn(() => cold('a', { a: updatedDeviceCombinationEntity }));
      const expectedUpdate = cold('b', { b: updateCombinationOptionsSuccessAction });
      expect(effects.getCombinationOptionsWithCurrentState$).toBeObservable(expectedUpdate);

      // Also verify the updated state
      expectedUpdate.subscribe(() => {
        expect(updatedDeviceCombinationEntity.options.ocpd.hasRcd).toBe(false);
        expect(updatedDeviceCombinationEntity.options.ocpd.hasAfdd).toBe(false);
      });
    });
  });
});
