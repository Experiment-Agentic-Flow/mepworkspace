import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RecommendedItemsSearchService } from '../services/recommended-items-search.service';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { RecommendedItemsSearchAdapter } from './recommended-items-search.adapter';
import { AnnotationViewModel } from '../models/annotation-view.model';
import { ActiveCanvas, CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '../application-services/state.service';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

describe('RecommendedItemsSearchAdapter', () => {

  const mockStateService = MockService(StateService);
  const estimate = { id: '12345' } as Estimate;

  ActiveCanvas.canvas = <any>{ discardActiveObject: () => {} };
  beforeEach(async () => {

    const recommendedItemsSearchService = MockService(RecommendedItemsSearchService);
    const canvasManager = MockService(CanvasManager);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RecommendedItemsSearchAdapter,
        { provide: RecommendedItemsSearchService, useFactory: () => recommendedItemsSearchService },
        { provide: StateService, useFactory: () => mockStateService },        
        { provide: CanvasManager, useFactory: () => canvasManager },
      ],
    });
  });

  it('should create', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimate$ = of(estimate);      
    const subject = TestBed.inject(RecommendedItemsSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to support category search', () => {
    const subject = TestBed.inject(RecommendedItemsSearchAdapter);
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimate$ = of(estimate);      
    expect(subject.filterCategoriesSupported).toEqual(true);
  });

  it('should be configured to perform client side paging', () => {
    const subject = TestBed.inject(RecommendedItemsSearchAdapter);
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimate$ = of(estimate);      
    expect(subject.paginationMode).toEqual('client');
  });

  describe('Keyword Search', () => {
    it('should be configured to NOT support keyword search', () => {
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);      
      expect(subject.keywordSearchSupported).toEqual(false);
    });
  });

  describe('RunSearchQuery', () => {
    it('should set the filterKey to the selected annotation group id then load recommended items', () => {
      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);

      spyOn(recommendedItemsSearchService, "getRecommendedTakeoffItems").and.returnValue(of([<any>{ description: 'Test item' }]));
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      const emits = [];
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'Duplex standard', id: 'ag123456' }],
        })
        .subscribe((results) => emits.push(results));

      expect(recommendedItemsSearchService.getRecommendedTakeoffItems).toHaveBeenCalledWith(estimate.id, 'Duplex standard','ag123456');
      expect(emits[0]).toEqual({ data: [{ description: 'Test item' }] });
    });

    it('should set the selectionInProgres flag to false when recommendedItems have loaded', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);
      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      spyOn(recommendedItemsSearchService, "getRecommendedTakeoffItems").and.returnValue(of([<any>{ description: 'Test item' }]));
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      const emits = [];
      subject.selectionInProgress = true;
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'Duplex standard', id: 'ag123456' }],
        })
        .subscribe((results) => emits.push(results));

      expect(recommendedItemsSearchService.getRecommendedTakeoffItems).toHaveBeenCalledWith(estimate.id, 'Duplex standard','ag123456');
      expect(emits[0]).toEqual({ data: [{ description: 'Test item' }] });
      expect(subject.selectionInProgress).toEqual(false);
    });

    it('should select the annotation group on the canvas that matches the  selected annotation group id', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      spyOn(canvasManager, "selectObjectsByGroupId");
      spyOn(ActiveCanvas.canvas, "discardActiveObject");
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);      
      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      spyOn(recommendedItemsSearchService, "getRecommendedTakeoffItems").and.returnValue(of([<any>{ description: 'Test item' }]));
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      const emits = [];
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'Duplex standard', id: 'ag123456' }],
        })
        .subscribe((results) => emits.push(results));

      expect(canvasManager.selectObjectsByGroupId).toHaveBeenCalledWith('ag123456', false);
      expect(ActiveCanvas.canvas.discardActiveObject).toHaveBeenCalled();
    });

    it('should not select the annotation group on the canvas if selection already in progress', () => {
      const canvasManager = TestBed.inject(CanvasManager);
      spyOn(canvasManager, "selectObjectsByGroupId");
      spyOn(ActiveCanvas.canvas, "discardActiveObject");
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);  
      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      spyOn(recommendedItemsSearchService, "getRecommendedTakeoffItems").and.returnValue(of([<any>{ description: 'Test item' }]));
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);

      const emits = [];
      subject.selectionInProgress = true;
      subject
        .runSearchQuery({
          searchTerm: '',
          filters: <any>[{ filterKey: 'abc123' }, { filterKey: 'Duplex standard', id: 'ag123456' }],
        })
        .subscribe((results) => emits.push(results));

      expect(canvasManager.selectObjectsByGroupId).not.toHaveBeenCalled();
      expect(ActiveCanvas.canvas.discardActiveObject).not.toHaveBeenCalled();
    });

    [
      null,
      [[]],
    ].forEach(test => {
      it('should return an empty list if no filters', () => {
        const stateService = TestBed.inject(StateService);
        stateService.selectedEstimate$ = of(estimate);  
        
        const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
        spyOn(recommendedItemsSearchService, "getRecommendedTakeoffItems").and.returnValue(of([<any>{ description: 'Test item' }]));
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
      const mockAnotationViewModel1 = <AnnotationViewModel>{ annotationGroupId: 'abc123', sourceName: 'Duplex 456', count: 100 };
      const mockAnotationViewModel2 = <AnnotationViewModel>{ annotationGroupId: 'abc456', sourceName: 'Triplex 789', count: 425 };
      const mockAnnotationList = [mockAnotationViewModel1, mockAnotationViewModel2];

      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);

      const recommendedItemsSearchService = TestBed.inject(RecommendedItemsSearchService);
      const listsSpy = spyOn(recommendedItemsSearchService, 'getAnnotationSourceNames').and.returnValue(of(mockAnnotationList));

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
        })
      ]);
    });
  });

  describe('loadFilterSubCategories()', () => {
    it('should return an empty list', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);
            
      const subject = TestBed.inject(RecommendedItemsSearchAdapter);
      let emits = [];

      subject.loadFilterSubCategories('', '').subscribe((results) => (emits = results));

      expect(emits.length).toEqual(0);
    });
  });
});