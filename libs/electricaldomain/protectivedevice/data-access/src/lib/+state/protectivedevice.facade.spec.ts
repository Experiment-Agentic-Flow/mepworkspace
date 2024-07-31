import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { CircuitProtectionDeviceType, DeviceDataId, NavigationServiceAction, ProjectSettingsRegulation } from '../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { ProtectivedeviceDataAccessConfig } from '../config/protectivedevice.config';
import { ProtectivedeviceEffects } from './protectivedevice.effects';
import { ProtectivedeviceFacade } from './protectivedevice.facade';
import {
  PROTECTIVEDEVICE_FEATURE_KEY,
  ProtectivedeviceState, protectivedeviceReducer
} from './protectivedevice.reducer';

interface TestSchema {
  protectivedevice: ProtectivedeviceState;
}

describe('ProtectivedeviceFacade', () => {
  let facade: ProtectivedeviceFacade;
  let store: Store<TestSchema>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  // const createProtectivedeviceEntity = (id: string, name = ''): ProtectivedeviceEntity => ({
  //   id,
  //   name: name || `name-${id}`,
  // });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(PROTECTIVEDEVICE_FEATURE_KEY, protectivedeviceReducer),
          EffectsModule.forFeature([ProtectivedeviceEffects]),
          HttpClientModule
        ],
        providers: [ProtectivedeviceFacade],
      })
      class CustomFeatureModule { }

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
        providers: [ProtectivedeviceDataAccessConfig]
      })
      class RootModule { }
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(ProtectivedeviceFacade);
      navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    });

    it('loaded == true when facade is initialized', async () => {
      let isLoaded = await firstValueFrom(facade.loaded$);

      isLoaded = await firstValueFrom(facade.loaded$);

      expect(isLoaded).toBe(false);
    });

  // TODO
  // TODO
  // TODO
  // TODO
  //   it('should handleNavigationAction: case NavigationServiceAction.Cancel', () => {
  //     navigationService.action = NavigationServiceAction.Cancel;

  //     const getDeviceSpy = jest.spyOn(facade, 'getDevice');
  //     const getCombinationSpy = jest.spyOn(facade, 'getCombination');

  //     facade.handleNavigationAction('projectId', 'ownerId', 'locationId');

  //     expect(getDeviceSpy).not.toHaveBeenCalled();
  //     expect(getCombinationSpy).not.toHaveBeenCalled();

  //     expect(navigationService.action).toBe(NavigationServiceAction.Cancel);
  //   });

  //   it('should handleNavigationAction: case NavigationServiceAction.Select', () => {
  //     navigationService.action = NavigationServiceAction.Select;

  //     let deviceDataId = {} as DeviceDataId;
  //     let deviceType = CircuitProtectionDeviceType.Ocpd;
  //     let isAutoRating = false;
  //     let rating = 15;

  //     navigationService.deviceDataId = deviceDataId;
  //     navigationService.deviceType = deviceType;
  //     navigationService.isAutoRating = isAutoRating;
  //     navigationService.rating = rating;

  //     const getDeviceSpy = jest.spyOn(facade, 'getDevice');
  //     const getCombinationSpy = jest.spyOn(facade, 'getCombination');

  //     facade.handleNavigationAction('projectId', 'ownerId', 'locationId');

  //     expect(getDeviceSpy).toHaveBeenCalledWith({
  //       regulation: ProjectSettingsRegulation,
  //       id: deviceDataId
  //     }, deviceType, isAutoRating, rating);

  //     expect(getCombinationSpy).not.toHaveBeenCalled();

  //     expect(navigationService.action).toBe(NavigationServiceAction.Select);
  //   });

  //   it('should handleNavigationAction: case default', () => {
  //     navigationService.action = NavigationServiceAction.NoAction;

  //     const getDeviceSpy = jest.spyOn(facade, 'getDevice');
  //     const getCombinationSpy = jest.spyOn(facade, 'getCombination');

  //     facade.handleNavigationAction('projectId', 'ownerId', 'locationId');

  //     expect(getDeviceSpy).not.toHaveBeenCalled();

  //     expect(getCombinationSpy).toHaveBeenCalledWith({
  //       regulation: ProjectSettingsRegulation,
  //       projectId: 'projectId',
  //       ownerId: 'ownerId',
  //       locationId: 'locationId',
  //     });

  //     expect(navigationService.action).toBe(NavigationServiceAction.Cancel);
  //   });
  });
});
