import { LuckinsItemPriceViewModel } from './../models/luckins-item-price-view.model';
import { cold, hot } from 'jasmine-marbles';
import {
  SearchResultsViewModel,
  DataFilter,
  LuckinsFittingViewModel,
  LuckinsSearchResultsViewModel,
  LuckinsItemPriceUpdate
} from '@hcworkspace/content-data';
import { TestBed } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/angular';
import { DataPersistence } from '@nrwl/nx';

import { ContentDataEffects } from './content-data.effects';
import {
  ContentDataLoadError,
  LoadContentData,
  ContentDataLoaded,
  LoadItemDetails,
  ItemDetailsLoaded,
  LoadDataSourceItems,
  DataSourceItemsLoaded,
  FetchPriceForLuckinsItems,
  PriceForLuckinsItemsLoaded,
  CheckForPriceUpdates,
  PriceUpdatesLoaded
} from './content-data.actions';
import { ContentDataService } from '../services/content-data.service';

describe('ContentDataEffects', () => {
  let actions$: Observable<any>;
  let subject: ContentDataEffects;

  const contentDataServiceStub: ContentDataService = <any>{
    searchItemProvided(id) {},
    getContentData(searchTerm): any {},
    getGridColumns: function() {},
    getItemDetails(id): any {},
    getDataSourceItems: () => {},
    fetchDataPrice: () => {},
    checkForPriceUpdate: () => {}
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
      const dataFilter: DataFilter = <any>{};
      actions$ = of(new LoadContentData(dataFilter));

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
      const dataFilter: DataFilter = <any>{};
      actions$ = hot('a', { a: new LoadContentData(dataFilter) });

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'getContentData').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.loadContentData$).toBeObservable(hot('a', { a: new ContentDataLoadError('error!') }));
    });
  });

  describe('loadItemDetails$', () => {
    it('should return a ItemDetailsLoaded action with the payload that includes LuckinsFittingViewModel', () => {
      const itemId: string = 'aaaa';
      actions$ = of(new LoadItemDetails(itemId));

      const contentDataServiceStub = TestBed.get(ContentDataService);
      const initialData: LuckinsFittingViewModel = <any>{};
      const serviceSpy = spyOn(contentDataServiceStub, 'getItemDetails').and.returnValue(of(initialData));

      let resultData: any = null;
      subject.loadItemDetails$.subscribe(d => (resultData = d));

      expect(resultData).toEqual(new ItemDetailsLoaded(initialData));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(subject.loadContentData$).toBeDefined;
      expect(subject.loadContentData$).toBeObservable;
    });

    it('should emit a ContentDataLoadError when an error occurs', () => {
      const itemId: string = 'aaaa';
      actions$ = hot('a', { a: new LoadItemDetails(itemId) });

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'getItemDetails').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.loadItemDetails$).toBeObservable(hot('a', { a: new ContentDataLoadError('error!') }));
    });
  });

  describe('loadDataSourceItems$', () => {
    it('should return a DataSourceItemsLoaded action with the payload that includes LuckinsSearchResultsViewModel', () => {
      actions$ = of(new LoadDataSourceItems([<any>{}]));

      const contentDataServiceStub = TestBed.get(ContentDataService);
      const initialData: LuckinsSearchResultsViewModel = <any>{};
      const serviceSpy = spyOn(contentDataServiceStub, 'getDataSourceItems').and.returnValue(of([initialData]));

      let resultData: any[] = [];
      subject.loadDataSourceItems$.subscribe(d => resultData.push(d));

      expect(resultData).toEqual([new DataSourceItemsLoaded(<any>jasmine.arrayContaining([initialData]))]);

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(subject.loadDataSourceItems$).toBeDefined;
      expect(subject.loadDataSourceItems$).toBeObservable;
      expect(resultData.length).toEqual(1);
    });

    it('should emit a ContentDataLoadError when an error occurs', () => {
      actions$ = hot('a', { a: new LoadDataSourceItems([<any>{}]) });

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'getDataSourceItems').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.loadDataSourceItems$).toBeObservable(hot('a', { a: new ContentDataLoadError('error!') }));
    });
  });

  describe('fetchPriceForLuckinsItems$', () => {
    it('should return a PriceForLuckinsItemsLoaded action with the payload that includes LuckinsItemPriceViewModel', () => {
      actions$ = of(new FetchPriceForLuckinsItems(<any>{}));

      const contentDataServiceStub = TestBed.get(ContentDataService);
      const initialPrice: LuckinsItemPriceViewModel = <any>{};
      const serviceSpy = spyOn(contentDataServiceStub, 'fetchDataPrice').and.returnValue(of(initialPrice));

      let resultPrice: any[] = [];
      subject.fetchPriceForLuckinsItems$.subscribe(result => resultPrice.push(result));

      expect(resultPrice[0]).toEqual(new PriceForLuckinsItemsLoaded(initialPrice));
      expect(resultPrice.length).toEqual(1);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(subject.fetchPriceForLuckinsItems$).toBeDefined;
      expect(subject.fetchPriceForLuckinsItems$).toBeObservable;
    });

    it('should emit a ContentDataLoadError when an error occurs', () => {
      actions$ = hot('a', { a: new FetchPriceForLuckinsItems(<any>{}) });

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'fetchDataPrice').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.fetchPriceForLuckinsItems$).toBeObservable(hot('a', { a: new ContentDataLoadError('error!') }));
    });
  });

  describe('checkForPriceUpdates$', () => {
    it('should return a PriceUpdatesLoaded action with payload', () => {
      actions$ = of(new CheckForPriceUpdates(<any>{}));

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'checkForPriceUpdate').and.returnValue(of(<any>{}));

      let resultPriceUpdates: any[] = [];
      subject.checkForPriceUpdates$.subscribe(result => resultPriceUpdates.push(result));

      expect(resultPriceUpdates[0]).toEqual(new PriceUpdatesLoaded(<any>{}));
      expect(resultPriceUpdates.length).toEqual(1);
    });

    it('should emit a ContentDataLoadError when an error occurs', () => {
      actions$ = hot('a', { a: new CheckForPriceUpdates(<any>{}) });

      const contentDataServiceStub = TestBed.get(ContentDataService);
      spyOn(contentDataServiceStub, 'checkForPriceUpdate').and.returnValue(cold('#', {}, 'error!'));

      expect(subject.checkForPriceUpdates$).toBeObservable(hot('a', { a: new ContentDataLoadError('error!') }));
    });
  });
});
