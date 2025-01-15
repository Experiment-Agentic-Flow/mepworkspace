import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import { readFirst } from '@nx/angular/testing';
import { SupplyDataAccessConfig } from '../config/supply.config';
import { SupplyEffects } from './supply.effects';
import { SupplyFacade } from './supply.facade';
import { SupplyEntity } from './supply.models';
import { SUPPLY_FEATURE_KEY, SupplyState, supplyReducer } from './supply.reducer';

interface TestSchema {
  supply: SupplyState;
}

describe('SupplyFacade', () => {
  let facade: SupplyFacade;
  let store: Store<TestSchema>;
  const createSupplyEntity = (id: string, name = '', prjid = ''): SupplyEntity => ({
    supplyId: id,
    projectId: prjid,
    name: name || `name-${id}`,
    currentState: {},
  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature(SUPPLY_FEATURE_KEY, supplyReducer),
          EffectsModule.forFeature([SupplyEffects]),
          HttpClientModule,
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          })
        ],
        providers: [SupplyFacade, SupplyDataAccessConfig],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.inject(Store);
      facade = TestBed.inject(SupplyFacade);
    });

    it('isloaded$ should have false as initial value', async () => {
      let isLoaded = await readFirst(facade.isLoaded$);
      expect(isLoaded).toBe(false);
    });
  });
});
