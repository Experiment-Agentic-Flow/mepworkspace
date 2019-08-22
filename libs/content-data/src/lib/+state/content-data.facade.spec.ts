import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFirst } from '@nrwl/nx/testing';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import { NxModule } from '@nrwl/angular';

import { ContentDataEffects } from './content-data.effects';
import { ContentDataFacade } from './content-data.facade';

import { contentDataQuery } from './content-data.selectors';
import { LoadContentData, ContentDataLoaded } from './content-data.actions';
import { ContentDataState, initialState, contentDataReducer } from './content-data.reducer';
import { SearchResultsViewModel, FittingDataFilter } from '@hcworkspace/content-data';

interface TestSchema {
  contentData: ContentDataState;
}

describe('ContentDataFacade', () => {
  let facade: ContentDataFacade;
  let store: Store<TestSchema>;

  const fittingDataFilter : FittingDataFilter = {
    searchWords: 'systemId',
    startRecordIndex: 1,
    productDisciplineID: 1,
    recordCount: 1,
    unitsOriginID: 1,
    manufacturerID: 1
  }
  const createContentData = (
    manufacturerName: string,
    fittingUnitsName: string,
    installType: string,
    longDescription: string,
    materialName: string,
    fittingEntryID: number,
    fittingIDNumber: string,
    productLine: string,
    product: string,
    base64Image: string,
    textMatchScore: number,
    componentGroup: string,
    subProductName: string
  ): SearchResultsViewModel => ({
    manufacturerName: manufacturerName,
    fittingUnitsName: fittingUnitsName,
    installType: installType,
    longDescription: longDescription,
    materialName: materialName,
    fittingEntryID: fittingEntryID,
    fittingIDNumber: fittingIDNumber,
    productLine: productLine,
    product: product,
    base64Image: base64Image,
    textMatchScore: textMatchScore,
    componentGroup: componentGroup,
    subProductName: subProductName
  });
  beforeEach(() => {

  });

  describe('used in NgModule', () => {
    beforeEach(() => {
      @NgModule({
        imports: [
          StoreModule.forFeature('contentData', contentDataReducer, { initialState }),
          EffectsModule.forFeature([ContentDataEffects])
        ],
        providers: [ContentDataFacade]
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule]
      })
      class RootModule {}
      TestBed.configureTestingModule({ imports: [RootModule] });

      store = TestBed.get(Store);
      facade = TestBed.get(ContentDataFacade);
    });

    // /**
    //  * The initially generated facade::loadAll() returns empty array
    //  */
    // it('loadAll() should return empty list with loaded == true', async done => {
    //   try {
    //     let list = await readFirst(facade.allContentData$);
    //     let isLoaded = await readFirst(facade.loaded$);

    //     expect(list.length).toBe(0);
    //     expect(isLoaded).toBe(false);

    //     facade.loadAll(fittingDataFilter);

    //     list = await readFirst(facade.allContentData$);
    //     isLoaded = await readFirst(facade.loaded$);

    //     expect(list.length).toBe(0);
    //     expect(isLoaded).toBe(true);

    //     done();
    //   } catch (err) {
    //     done.fail(err);
    //   }
    // });

    // /**
    //  * Use `ContentDataLoaded` to manually submit list for state management
    //  */
    // it('allContentData$ should return the loaded list; and loaded flag == true', async done => {
    //   try {
    //     let list = await readFirst(facade.allContentData$);
    //     let isLoaded = await readFirst(facade.loaded$);

    //     expect(list.length).toBe(0);
    //     expect(isLoaded).toBe(false);

    //     store.dispatch(new ContentDataLoaded([createContentData(
    //       'manufacturer1',
    //       'fittingUnitsName1',
    //       'installtype1',
    //       'longdescription1',
    //       'materialname1',
    //       1,
    //       'fittingidnumber1',
    //       'productline1',
    //       'product1',
    //       'base64image1',
    //       1,
    //       'componentgroup1',
    //       'subproductname1'
    //     )]));

    //     list = await readFirst(facade.allContentData$);
    //     isLoaded = await readFirst(facade.loaded$);

    //     expect(list.length).toBe(2);
    //     expect(isLoaded).toBe(true);

    //     done();
    //   } catch (err) {
    //     done.fail(err);
    //   }
    // });
  });
});
