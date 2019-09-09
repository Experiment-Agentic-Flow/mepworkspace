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

  const contentDataServiceStub: ContentDataService = <any>{
    searchItemProvided(id) {},
    getContentData(searchTerm): any {},
    getGridColumns: function() {}
  };

  beforeEach(() => {
    const mockContentDataService = jasmine.createSpyObj('ContentDataService', ['getContentData']);
    const initialData: SearchResultsViewModel = <any>{};
    mockContentDataService.getContentData.and.returnValue([of(initialData)]);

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
      const fittingDataFilter: FittingDataFilter = <any>{};
      actions$ = of(new LoadContentData(fittingDataFilter));

      const contentDataServiceStub = TestBed.get(ContentDataService);
      const initialData: SearchResultsViewModel = <any>{};
      const serviceSpy = spyOn(contentDataServiceStub, 'getContentData').and.returnValue(of([initialData]));

      let resultData: any[] = [];
      subject.loadContentData$.subscribe(d => resultData.push(d));

      expect(resultData).toEqual([new ContentDataLoaded(<any>jasmine.arrayContaining([initialData]))]);

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(subject.loadContentData$).toBeDefined;
      expect(subject.loadContentData$).toBeObservable;
      expect(resultData.length).toEqual(1);
    });

    it('should emit a ContentDataLoadError when an error occurs', () => {
      const fittingDataFilter: FittingDataFilter = <any>{};
      actions$ = hot('a', { a: new LoadContentData(fittingDataFilter) });

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'getContentData').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.loadContentData$).toBeObservable(hot('a', { a: new ContentDataLoadError('error!') }));
    });
  });
});
