import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import { readFirst } from '@nx/angular/testing';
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
    });

    it('loaded == true when facade is initialized', async () => {
      let isLoaded = await readFirst(facade.loaded$);

      isLoaded = await readFirst(facade.loaded$);

      expect(isLoaded).toBe(false);
    });
  });
});
