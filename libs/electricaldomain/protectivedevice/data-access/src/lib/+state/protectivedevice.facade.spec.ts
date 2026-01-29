import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { AptrinsicService } from '../../../../../../shared/platform/gainsight/util/src';
import { CircuitProtectionDeviceType, DeviceDataId, NavigationServiceAction } from '../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { WebViewService } from '../../../../../common/data-access/src/lib/web-view-service';
import { ProtectivedeviceDataAccessConfig } from '../config/protectivedevice.config';
import * as ProtectivedeviceActions from './protectivedevice.actions';
import { ProtectivedeviceEffects } from './protectivedevice.effects';
import { ProtectivedeviceFacade } from './protectivedevice.facade';
import { GetFilteredRequest } from './protectivedevice.models';
import {
  PROTECTIVEDEVICE_FEATURE_KEY,
  ProtectivedeviceState, protectivedeviceReducer
} from './protectivedevice.reducer';

interface TestSchema {
  protectivedevice: ProtectivedeviceState;
}

jest.mock('../../../../../../shared/platform/gainsight/util/src', () => ({
  AptrinsicService: jest.fn().mockImplementation(() => ({}))
}));
jest.mock('../../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user', () => ({
  GainsightUser: jest.fn().mockImplementation(() => ({}))
}));

describe('ProtectivedeviceFacade', () => {
  let facade: ProtectivedeviceFacade;
  let store: Store<TestSchema>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  // Shared test constants
  const projectId = 'projectId';
  const ownerId = 'ownerId';
  const locationId = 'locationId';
  aptrinsicService = {
      aptrinsicTrack: jest.fn(),
  } as unknown as jest.Mocked<AptrinsicService>;

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(PROTECTIVEDEVICE_FEATURE_KEY, protectivedeviceReducer),
          EffectsModule.forFeature([ProtectivedeviceEffects]),
          HttpClientModule
        ],
        providers: [ProtectivedeviceFacade, 
        { provide: AptrinsicService, useValue: aptrinsicService }],
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
        providers: [ProtectivedeviceDataAccessConfig, 
        { provide: AptrinsicService, useValue: aptrinsicService }],
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(ProtectivedeviceFacade);
      navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
      TestBed.inject(WebViewService);
    });

    it('loaded == true when facade is initialized', async () => {
      let isLoaded = await firstValueFrom(facade.loaded$);

      isLoaded = await firstValueFrom(facade.loaded$);

      expect(isLoaded).toBe(false);
    });

    it('should getFiltered', () => {
      const getFilteredRequest = {} as GetFilteredRequest;
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getFiltered(getFilteredRequest);

      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.getFiltered({ getFilteredRequest }));
    });

    it('should getCombinationOptions', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getCombinationOptions(projectId, ownerId, locationId);

      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.getCombinationOptions(
        { projectId, ownerId, locationId }));
      expect(navigationService.action).toBe(NavigationServiceAction.Cancel);
    });

    it('should applyCombinationChanges', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.applyCombinationChanges(projectId, ownerId, locationId);

      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.applyCombinationChanges(
        { projectId, ownerId, locationId }));
    });

    it('should changeDevice', () => {
      const deviceDataId = {} as DeviceDataId;
      const deviceType = CircuitProtectionDeviceType.Ocpd;
      const isAutoRating = false;
      const rating = 15;

      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.changeDevice(projectId, ownerId, locationId, deviceDataId, deviceType, isAutoRating, rating);

      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.changeDevice(
        { projectId, ownerId, locationId, deviceDataId, deviceType, isAutoRating, rating }));
    });

    it('should addDevice', () => {
      const deviceType = CircuitProtectionDeviceType.Ocpd;

      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.addDevice(projectId, ownerId, locationId, deviceType);

      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.addDevice(
        { projectId, ownerId, locationId, deviceType }));
      expect(navigationService.action).toBe(NavigationServiceAction.Add);
    });

    it('should removeDevice', () => {
      const deviceType = CircuitProtectionDeviceType.Ocpd;

      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.removeDevice(projectId, ownerId, locationId, deviceType);

      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.removeDevice({ projectId, ownerId, locationId, deviceType }));
      expect(navigationService.action).toBe(NavigationServiceAction.Remove);
    });

    it('should getCombinationOptionsForConductor', () => {
      const cableId = 'cableId';

      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getCombinationOptionsForConductor(projectId, cableId);

      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.getCombinationOptionsForConductor(
        { projectId, conductorId: cableId }));
      expect(navigationService.action).toBe(NavigationServiceAction.Cancel);
    });

    it('should getBulkCombinationOptions', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const navigationAction = NavigationServiceAction.NoAction;
      navigationService.action = navigationAction;
      navigationService.getBulkCombinationOptionsHasBeenCalled = false;

      facade.getBulkCombinationOptions(projectId, ownerId);
      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.getBulkCombinationOptions(
        { projectId, ownerId }));
      expect(navigationService.action).toBe(NavigationServiceAction.Cancel);
      expect(navigationService.getBulkCombinationOptionsHasBeenCalled).toBe(true);

      navigationService.getBulkCombinationOptionsHasBeenCalled = false;
      facade.getBulkCombinationOptions(projectId, ownerId, navigationAction);
      expect(dispatchSpy).toHaveBeenCalledWith(ProtectivedeviceActions.getBulkCombinationOptions(
        { projectId, ownerId }));
      expect(navigationService.action).toBe(navigationAction);
      expect(navigationService.getBulkCombinationOptionsHasBeenCalled).toBe(true);
    });

    it('should handleNavigationAction: case NavigationServiceAction.Cancel', () => {
      navigationService.action = NavigationServiceAction.Cancel;

      const changeDeviceSpy = jest.spyOn(facade, 'changeDevice');
      const getCombinationOptionsSpy = jest.spyOn(facade, 'getCombinationOptions');

      facade.handleNavigationAction(projectId, ownerId, locationId);

      expect(changeDeviceSpy).not.toHaveBeenCalled();
      expect(getCombinationOptionsSpy).not.toHaveBeenCalled();

      expect(navigationService.action).toBe(NavigationServiceAction.Cancel);
    });

    it('should handleNavigationAction: case NavigationServiceAction.Add', () => {
      navigationService.action = NavigationServiceAction.Add;

      const changeDeviceSpy = jest.spyOn(facade, 'changeDevice');
      const getCombinationOptionsSpy = jest.spyOn(facade, 'getCombinationOptions');

      facade.handleNavigationAction(projectId, ownerId, locationId);

      expect(changeDeviceSpy).not.toHaveBeenCalled();
      expect(getCombinationOptionsSpy).not.toHaveBeenCalled();

      expect(navigationService.action).toBe(NavigationServiceAction.Add);
    });

    it('should handleNavigationAction: case NavigationServiceAction.Remove', () => {
      navigationService.action = NavigationServiceAction.Remove;

      const changeDeviceSpy = jest.spyOn(facade, 'changeDevice');
      const getCombinationOptionsSpy = jest.spyOn(facade, 'getCombinationOptions');

      facade.handleNavigationAction(projectId, ownerId, locationId);

      expect(changeDeviceSpy).not.toHaveBeenCalled();
      expect(getCombinationOptionsSpy).not.toHaveBeenCalled();

      expect(navigationService.action).toBe(NavigationServiceAction.Remove);
    });

    it('should handleNavigationAction: case NavigationServiceAction.Select', () => {
      navigationService.action = NavigationServiceAction.Select;

      const deviceDataId = {} as DeviceDataId;
      const deviceType = CircuitProtectionDeviceType.Ocpd;
      const isAutoRating = false;
      const rating = 15;

      navigationService.deviceDataId = deviceDataId;
      navigationService.deviceType = deviceType;
      navigationService.isAutoRating = isAutoRating;
      navigationService.rating = rating;

      const changeDeviceSpy = jest.spyOn(facade, 'changeDevice');
      const getCombinationOptionsSpy = jest.spyOn(facade, 'getCombinationOptions');

      facade.handleNavigationAction(projectId, ownerId, locationId);

      expect(changeDeviceSpy).toHaveBeenCalledWith(
        projectId,
        ownerId,
        locationId,
        deviceDataId,
        deviceType,
        isAutoRating,
        rating
      );

      expect(getCombinationOptionsSpy).not.toHaveBeenCalled();

      expect(navigationService.action).toBe(NavigationServiceAction.Cancel);
    });

    it('should handleNavigationAction: case default', () => {
      navigationService.action = NavigationServiceAction.NoAction;

      const changeDeviceSpy = jest.spyOn(facade, 'changeDevice');
      const getCombinationOptionsSpy = jest.spyOn(facade, 'getCombinationOptions');

      facade.handleNavigationAction(projectId, ownerId, locationId);

      expect(changeDeviceSpy).not.toHaveBeenCalled();

      expect(getCombinationOptionsSpy).toHaveBeenCalledWith(projectId, ownerId, locationId);

      expect(navigationService.action).toBe(NavigationServiceAction.Cancel);
    });

    it('should updateIsExemptFromEarthFaultSelectivityChecks', () => {
      const isExempt = true;
      const deviceType = CircuitProtectionDeviceType.AddOnRcd;
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.updateIsExemptFromEarthFaultSelectivityChecks(isExempt, deviceType);

      expect(dispatchSpy).toHaveBeenCalledWith(
        ProtectivedeviceActions.setIsExemptFromEarthFaultSelectivityChecks({
          isExemptFromEarthFaultSelectivityChecks: isExempt,
          deviceType
        })
      );
    });
  });
});