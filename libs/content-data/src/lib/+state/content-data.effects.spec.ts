import { FittingDataFilter, SearchResultsViewModel } from '@hcworkspace/content-data';
import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { ContentDataEffects } from './content-data.effects';
import { LoadContentData, ContentDataLoaded } from './content-data.actions';
import { ContentDataService } from '../services/content-data.service';

describe('ContentDataEffects', () => {
  let actions: Observable<any>;
  let effects: ContentDataEffects;

  const fittingDataFilter: FittingDataFilter = {
    searchWords: 'systemId',
    startRecordIndex: 0,
    productDisciplineID: 1,
    recordCount: 1,
    unitsOriginID: 1,
    manufacturerID: 1
  };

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

  const contentDataService: ContentDataService = <any>{
    searchItemProvided(id) {},
    getContentData(searchTerm): any {},
    addBDItem(fittingId, estimateId, picklistId) {}
  };

  beforeEach(() => {

    const mockContentDataService = jasmine.createSpyObj('ContentDataService', ['getContentData']);
    mockContentDataService.getContentData.and.returnValue( [of( {
      manufacturerName: 'manufacturer1',
      fittingUnitsName: 'fittingUnitsName1',
      installType: 'installtype1',
      longDescription: 'longdescription1',
      materialName: 'materialname1',
      fittingEntryID: 1,
      fittingIDNumber: 'fittingidnumber1',
      productLine: 'productline1',
      product: 'product1',
      base64Image: 'base64image1',
      textMatchScore: 1,
      componentGroup: 'componentgroup1',
      subProductName: 'subproductname1'} )] );

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ContentDataEffects,
        DataPersistence,
        provideMockActions(() => actions),
        {
          provide: ContentDataService,
          useValue: mockContentDataService
        }
      ]
    });

    effects = TestBed.get(ContentDataEffects);
  });

  // describe('loadContentData$', () => {
  //   it('should work', () => {
  //     actions = hot('-a-|', { a: new LoadContentData(fittingDataFilter) });
  //     expect(effects.loadContentData$).toBeObservable(
  //       hot('-a-|', {
  //         a: new ContentDataLoaded([
  //           createContentData(
  //             'manufacturer1',
  //             'fittingUnitsName1',
  //             'installtype1',
  //             'longdescription1',
  //             'materialname1',
  //             1,
  //             'fittingidnumber1',
  //             'productline1',
  //             'product1',
  //             'base64image1',
  //             1,
  //             'componentgroup1',
  //             'subproductname1'
  //           )
  //         ])
  //       })
  //     );
  //   });
  // });
});
