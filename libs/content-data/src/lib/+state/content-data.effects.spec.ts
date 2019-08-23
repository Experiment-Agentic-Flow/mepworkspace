import { GridColumn } from './../models/grid-column.model';
import { FittingDataFilter, SearchResultsViewModel } from '@hcworkspace/content-data';
import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { hot, cold } from '@nrwl/angular/testing';
import { DataPersistence } from '@nrwl/nx';

import { ContentDataEffects } from './content-data.effects';
import {
  GridColumnsLoaded,
  LoadGridColumns,
  ContentDataLoadError
} from './content-data.actions';
import { ContentDataService } from '../services/content-data.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ContentDataEffects', () => {
  let actions$: Observable<any>;
  let subject: ContentDataEffects;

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

  const contentDataServiceStub: ContentDataService = <any>{
    searchItemProvided(id) {},
    getContentData(searchTerm): any {},
    addBDItem(fittingId, estimateId, picklistId) {},
    getGridColumns: function() {}
  };

  beforeEach(() => {
    const mockContentDataService = jasmine.createSpyObj('ContentDataService', ['getContentData']);
    mockContentDataService.getContentData.and.returnValue([
      of({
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
        subProductName: 'subproductname1'
      })
    ]);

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

  fdescribe('loadGridColumns$', () => {
    it('should return a GridColumnsLoaded action with the payload that includes the grid Columns', () => {
      actions$ = of(new LoadGridColumns());

      const contentDataServiceStub = TestBed.get(ContentDataService);
      const serviceSpy = spyOn(contentDataServiceStub, 'getGridColumns').and.returnValue(
        of([{ caption: 'col1', dataField: 'field1' }, { caption: 'col2', dataField: 'field2' }])
      );

      let columns: any[] = [];
      subject.loadGridColumns$.subscribe(c => columns.push(c));

      expect(columns).toEqual([
        new GridColumnsLoaded(<any>jasmine.arrayContaining([
          {
            caption: 'col1',
            dataField: 'field1'
          },
          { caption: 'col2', dataField: 'field2' }
        ]))
      ]);

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(subject.loadGridColumns$).toBeDefined;
      expect(subject.loadGridColumns$).toBeObservable;
    });

    it('should emit a ContentDataLoadError when an error occurs', () => {
      actions$ = hot('a', { a: new LoadGridColumns() });

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'getGridColumns').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.loadGridColumns$).toBeObservable(hot('a', { a: new ContentDataLoadError('error!') }));
    });
  });
});
