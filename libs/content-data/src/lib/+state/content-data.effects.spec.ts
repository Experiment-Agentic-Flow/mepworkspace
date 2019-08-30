import { cold, hot } from 'jasmine-marbles';
import { FittingDataFilter, SearchResultsViewModel } from '@hcworkspace/content-data';
import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/nx';

import { ContentDataEffects } from './content-data.effects';
import { ContentDataLoadError, LoadContentData, ContentDataLoaded } from './content-data.actions';
import { ContentDataService } from '../services/content-data.service';

describe('ContentDataEffects', () => {
  let actions$: Observable<any>;
  let subject: ContentDataEffects;
  let state: any;

  const fittingDataFilter: FittingDataFilter = {
    searchWords: 'systemId',
    startRecordIndex: 0,
    productDisciplineID: 1,
    recordCount: 1,
    unitsOriginID: 1,
    manufacturerID: 1
  };

  const createContentData = (
    manufacturerName: string = 'manufacturerName',
    fittingUnitsName: string = 'fittingUnitsName',
    installType: string = 'installType',
    longDescription: string = 'longDescription',
    materialName: string = 'materialName',
    fittingEntryID: number = 123,
    fittingIDNumber: string = 'fittingIDNumber',
    productLine: string = 'productLine',
    product: string = 'product',
    base64Image: string = 'imageUrl',
    textMatchScore: number = 7,
    componentGroup: string = 'componentGroup',
    subProductName: string = 'subProductName'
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

  const contentDataServiceStub: ContentDataService = <any>{
    searchItemProvided(id) {},
    getContentData(searchTerm): any {},
    getGridColumns: function() {}
  };

  beforeEach(() => {
    const mockContentDataService = jasmine.createSpyObj('ContentDataService', ['getContentData']);
    mockContentDataService.getContentData.and.returnValue([of(createContentData())]);

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ContentDataEffects,
        DataPersistence,
        {
          provide: ContentDataService,
          useFactory: () => contentDataServiceStub
        },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(ContentDataEffects);
  });

  describe('loadContentData$', () => {
    it('should return a ContentDataLoaded action with the payload that includes SearchResultsViewModel', () => {
      actions$ = of(new LoadContentData(fittingDataFilter));

      const contentDataServiceStub = TestBed.get(ContentDataService);
      const initialContentData = createContentData();
      const serviceSpy = spyOn(contentDataServiceStub, 'getContentData').and.returnValue(of([initialContentData]));

      let resultData: any[] = [];
      subject.loadContentData$.subscribe(d => resultData.push(d));

      expect(resultData).toEqual([new ContentDataLoaded(<any>jasmine.arrayContaining([initialContentData]))]);

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(subject.loadContentData$).toBeDefined;
      expect(subject.loadContentData$).toBeObservable;
      expect(resultData.length).toEqual(1);
    });

    it('should emit a ContentDataLoadError when an error occurs', () => {
      actions$ = hot('a', { a: new LoadContentData(fittingDataFilter) });

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'getContentData').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.loadContentData$).toBeObservable(hot('a', { a: new ContentDataLoadError('error!') }));
    });
  });
});
