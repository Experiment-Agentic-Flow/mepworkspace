import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/angular/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { LicenseEntity } from './license.models';
import { LicenseEffects } from './license.effects';
import { LicenseFacade } from './license.facade';

import * as LicenseSelectors from './license.selectors';
import * as LicenseActions from './license.actions';
import { LICENSE_FEATURE_KEY, State, initialState, reducer } from './license.reducer';

interface TestSchema {
  license: State;
}

describe('LicenseFacade', () => {
  let facade: LicenseFacade;
  let store: Store<TestSchema>;
  const createLicenseEntity = (id: string, name = '') =>
    ({
      id,
      name: name || `name-${id}`,
    } as LicenseEntity);

  beforeEach(() => {});

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [StoreModule.forFeature(LICENSE_FEATURE_KEY, reducer), EffectsModule.forFeature([LicenseEffects])],
        providers: [LicenseFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(LicenseFacade);
    });

    /**
     * The initially generated facade::loadAll() returns empty array
     */
    it('loadAll() should return empty list with loaded == true', async (done) => {
      try {
        let list = await readFirst(facade.allLicense$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(LicenseActions.loadLicense());

        list = await readFirst(facade.allLicense$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });

    /**
     * Use `loadLicenseSuccess` to manually update list
     */
    it('allLicense$ should return the loaded list; and loaded flag == true', async (done) => {
      try {
        let list = await readFirst(facade.allLicense$);
        let isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(0);
        expect(isLoaded).toBe(false);

        facade.dispatch(
          LicenseActions.loadLicenseSuccess({
            license: [createLicenseEntity('AAA'), createLicenseEntity('BBB')],
          })
        );

        list = await readFirst(facade.allLicense$);
        isLoaded = await readFirst(facade.loaded$);

        expect(list.length).toBe(2);
        expect(isLoaded).toBe(true);

        done();
      } catch (err) {
        done.fail(err);
      }
    });
  });
});
