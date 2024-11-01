import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ActiveCanvas } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { RecommendedItemsSearchService } from '../services/recommended-items-search.service';
import { RecommendedItemsSearchAdapter } from './recommended-items-search.adapter';

describe('RecommendedItemsSearchAdapter', () => {
  let estimate: Estimate;

  beforeEach(async () => {
    ActiveCanvas.canvas = <any>{ discardActiveObject: () => {} };

    estimate = { id: '12345' } as Estimate;

    const mockStateService = MockService(StateService, {
      selectedEstimate$: of({ id: '12345' } as Estimate),
    });

    const recommendedItemsSearchService = MockService(RecommendedItemsSearchService);

    const graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      selectAnnotationsByGroupIds: () => {},
    });

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RecommendedItemsSearchAdapter,
        { provide: RecommendedItemsSearchService, useFactory: () => recommendedItemsSearchService },
        { provide: StateService, useFactory: () => mockStateService },
        { provide: SharedGraphicalTakeoffApi, useValue: graphicalTakeoffApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(RecommendedItemsSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to support category search', () => {
    const subject = TestBed.inject(RecommendedItemsSearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(true);
  });

  it('should be configured to perform client side paging', () => {
    const subject = TestBed.inject(RecommendedItemsSearchAdapter);
    expect(subject.paginationMode).toEqual('client');
  });

  describe('Keyword Search', () => {
    it('should be configured to NOT support keyword search', () => {
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(false);
    });
  });

  describe('RunSearchQuery', () => {
    it('should set the filterKey to the selected annotation group id then load recommended items', () => {
      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      spyOn(recommendedItemsSearchService, 'getRecommendedTakeoffItems').and.returnValue(
        of([<any>{ description: 'Test item' }])
      );
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      const emits = [];
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'Duplex standard', id: 'ag123456' }],
        })
        .subscribe((results) => emits.push(results));

      expect(recommendedItemsSearchService.getRecommendedTakeoffItems).toHaveBeenCalledWith(
        estimate.id,
        'Duplex standard',
        'ag123456'
      );
      expect(emits[0]).toEqual({ data: [{ description: 'Test item' }] });
    });

    it('should set the selectionInProgres flag to false when recommendedItems have loaded', () => {
      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      spyOn(recommendedItemsSearchService, 'getRecommendedTakeoffItems').and.returnValue(
        of([<any>{ description: 'Test item' }])
      );
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      const emits = [];
      subject.selectionInProgress = true;
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'Duplex standard', id: 'ag123456' }],
        })
        .subscribe((results) => emits.push(results));

      expect(recommendedItemsSearchService.getRecommendedTakeoffItems).toHaveBeenCalledWith(
        estimate.id,
        'Duplex standard',
        'ag123456'
      );
      expect(emits[0]).toEqual({ data: [{ description: 'Test item' }] });
      expect(subject.selectionInProgress).toEqual(false);
    });

    it('should select the annotation group on the canvas that matches the  selected annotation group id', () => {
      const graphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
      spyOn(graphicalTakeoffApi, 'selectAnnotationsByGroupIds');
      spyOn(ActiveCanvas.canvas, 'discardActiveObject');
      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      spyOn(recommendedItemsSearchService, 'getRecommendedTakeoffItems').and.returnValue(
        of([<any>{ description: 'Test item' }])
      );
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      const emits = [];
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'Duplex standard', id: 'ag123456' }],
        })
        .subscribe((results) => emits.push(results));

      expect(graphicalTakeoffApi.selectAnnotationsByGroupIds).toHaveBeenCalledWith(['ag123456'], false);
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
    });

    it('should not select the annotation group on the canvas if selection already in progress', () => {
      const graphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
      spyOn(graphicalTakeoffApi, 'selectAnnotationsByGroupIds');
      spyOn(ActiveCanvas.canvas, 'discardActiveObject');
      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      spyOn(recommendedItemsSearchService, 'getRecommendedTakeoffItems').and.returnValue(
        of([<any>{ description: 'Test item' }])
      );
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      const emits = [];
      subject.selectionInProgress = true;
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'Duplex standard', id: 'ag123456' }],
        })
        .subscribe((results) => emits.push(results));

      expect(graphicalTakeoffApi.selectAnnotationsByGroupIds).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
    });

    [null, [[]]].forEach((test) => {
      it('should return an empty list if no filters', () => {
        const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
        spyOn(recommendedItemsSearchService, 'getRecommendedTakeoffItems').and.returnValue(
          of([<any>{ description: 'Test item' }])
        );
        const subject = TestBed.inject(RecommendedItemsSearchAdapter);

        let emits = [];
        subject
          .runSearchQuery({
            searchTerm: '',
            filters: <any>test,
          })
          .subscribe((results) => (emits = results.data));

        expect(recommendedItemsSearchService.getRecommendedTakeoffItems).not.toHaveBeenCalled();
        expect(emits.length).toEqual(0);
      });
    });
  });

  describe('loadFilterCategories()', () => {
    it('should not return a list of search filters categorys', () => {
      const mockAnotationViewModel1 = <AnnotationViewModel>{
        annotationGroupId: 'abc123',
        sourceName: 'Duplex 456',
        count: 100,
      };
      const mockAnotationViewModel2 = <AnnotationViewModel>{
        annotationGroupId: 'abc456',
        sourceName: 'Triplex 789',
        count: 425,
      };
      const mockAnnotationList = [mockAnotationViewModel1, mockAnotationViewModel2];

      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      const listsSpy = spyOn(recommendedItemsSearchService, 'getAnnotationSourceNames').and.returnValue(
        of(mockAnnotationList)
      );

      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      let emits = [];

      subject.loadFilterCategories().subscribe((results) => (emits = results));

      expect(listsSpy).toHaveBeenCalled();
      expect(emits).toEqual([
        jasmine.objectContaining({
          filterKey: 'Duplex 456',
          filterHeading: 'Duplex 456 (100)',
          hasChildren: false,
        }),
        jasmine.objectContaining({
          filterKey: 'Triplex 789',
          filterHeading: 'Triplex 789 (425)',
          hasChildren: false,
        }),
      ]);
    });
  });

  describe('loadFilterSubCategories()', () => {
    it('should return an empty list', () => {
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);
      let emits = [];

      subject.loadFilterSubCategories('', '').subscribe((results) => (emits = results));

      expect(emits.length).toEqual(0);
    });
  });
});
