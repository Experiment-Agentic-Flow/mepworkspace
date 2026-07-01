import { NgModule } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';
import { TranslocoService } from '@jsverse/transloco';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditDataAccessConfig } from '../config/bulkedit.config';
import { BulkEditEffects } from './bulkedit.effects';
import { BulkEditFacade } from './bulkedit.facade';
import { BulkEditExtraInfoProviderService } from '../services/bulkedit-extraInfo-provider-service';
import { BulkEditEntity, DisplayableDeviceCombination } from './bulkedit.models';
import { BulkEditState, bulkEditReducer } from './bulkedit.reducer';
import { firstValueFrom } from 'rxjs';
import { Regulation } from '@hcworkspace/electricaldomain/common/data-access';

interface TestSchema {
  bulkEdit: BulkEditState;
}

describe('BulkEditFacade', () => {
  let facade: BulkEditFacade;
  let store: Store<TestSchema>;
  let translocoServiceMock: Pick<TranslocoService, 'getActiveLang' | 'getDefaultLang'>;
  let bulkEditExtraInfoProviderServiceMock: Pick<BulkEditExtraInfoProviderService, 'requestExtraInfo'>;
  const createBulkEditEntity = (id: string, name = ''): BulkEditEntity => ({
    id,
    name: name || `name-${id}`,
  });
  const createProtectiveDeviceCombination = (ownerId: string, locationId: string): DisplayableDeviceCombination => ({
    ownerId,
    locationId,
  } as DisplayableDeviceCombination);

  describe('used in NgModule', () => {
    beforeEach(() => {
      jest.resetAllMocks();

      translocoServiceMock = {
        getActiveLang: jest.fn().mockReturnValue('en'),
        getDefaultLang: jest.fn().mockReturnValue('en'),
      };

      bulkEditExtraInfoProviderServiceMock = {
        requestExtraInfo: jest.fn(),
      };

      @NgModule({
        imports: [
          StoreModule.forFeature('bulkEdit', bulkEditReducer),
          EffectsModule.forFeature([BulkEditEffects]),
        ],
        providers: [
          BulkEditFacade,
          provideHttpClient(),
          {
            provide: BulkEditDataAccessConfig,
            useValue: {
              production: false,
              viewProject_URI: 'http://test-view-project',
              cableLogic_URI: 'http://test-cable',
              loadLogic_URI: 'http://test-load',
              distributionBoardLogic_URI: 'http://test-distributionboard',
              protectiveDeviceLogic_URI: 'http://test-pd',
            } satisfies BulkEditDataAccessConfig,
          },
          { provide: BulkEditExtraInfoProviderService, useValue: bulkEditExtraInfoProviderServiceMock },
          { provide: TranslocoService, useValue: translocoServiceMock },
        ],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(BulkEditFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await firstValueFrom(facade.allBulkEdit$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await firstValueFrom(facade.allBulkEdit$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    /**
     * Use `loadBulkEditSuccess` to manually update list
     */
    it('allBulkEdit$ should return the loaded list; and loaded flag == true', async () => {
      let list = await firstValueFrom(facade.allBulkEdit$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        BulkEditActions.loadBulkEditSuccess({
          bulkEdit: [createBulkEditEntity('AAA'), createBulkEditEntity('BBB')],
        })
      );

      list = await firstValueFrom(facade.allBulkEdit$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });

    it('should dispatch batchApplyProtectiveDevices when batchApplyProtectiveDevices is called', () => {
      // Arrange
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const projectId = 'proj-1';
      const proposedStates = [createProtectiveDeviceCombination('owner-1', 'loc-1')];

      // Act
      facade.batchApplyProtectiveDevices(projectId, proposedStates);

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(
        BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates })
      );
    });

    it('bulkProtectiveDevicesSignal should return the readonly list of protective devices', () => {
      // Arrange
      const devices = [
        createProtectiveDeviceCombination('owner-1', 'loc-1'),
        createProtectiveDeviceCombination('owner-2', 'loc-2'),
      ];
      store.dispatch(
        BulkEditActions.getBulkProtectiveDevicesSuccess({
          response: { devices, regulation: Regulation.Vde2023 },
        })
      );
    
      // Act
      const result = facade.bulkProtectiveDevicesSignal();
    
      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].ownerId).toBe('owner-1');
      expect(result[1].locationId).toBe('loc-2');
    });

    it('regulationSignal should return the regulation', () => {
      // Arrange
      const regulation = Regulation.UkAmendment3;
      store.dispatch(
        BulkEditActions.getBulkProtectiveDevicesSuccess({
          response: { devices: [], regulation },
        })
      );
    
      // Act
      const result = facade.regulationSignal();
    
      // Assert
      expect(result).toBe(regulation);
    });
  });
});
