import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RecommendedItemsSearchService } from './recommended-items-search.service';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { Mock, MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';

const config: MyContentDataAccessConfig = <any>{};

describe('RecommendedItemsSearchService', () => {

  const stateService = MockService(StateService);


  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RecommendedItemsSearchService,
        { provide: StateService, useFactory: () => stateService },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(RecommendedItemsSearchService);
    expect(subject).toBeTruthy();
  });

  describe('getAnnotationSourceNames()', () => {
    it('should return a sorted array of annotations by sourcename a- z and then count from state', () => {
      const mockAnotation1 = <any>{ id: 'abc123', sourceName: 'Duplex 456', annotations: [{item: 1},{item: 2}] };
      const mockAnotation2 = <any>{ id: 'abc456', sourceName: null, annotations: [{item: 1}] };
      const mockAnotation3 = <any>{ id: 'abc789', sourceName: undefined, annotations: [{item: 1}] };
      const mockAnotation4 = <any>{ id: 'abc1011', sourceName: "", annotations: [{item: 1},{item: 2}, {item: 3},{item: 4}] };
      const mockAnotation5 = <any>{ id: 'abc1213', sourceName: 'Triplex 789', annotations: [{item: 1},{item: 2}, {item: 3},{item: 4}] };
      const mockAnotation6 = <any>{ id: 'abc1415', sourceName: 'Triplex 789', annotations: [{item: 1},{item: 2}, {item: 4}] };

      const mockAnnotationList = [mockAnotation5, mockAnotation2, mockAnotation3,mockAnotation6, mockAnotation4, mockAnotation1];

      const stateService = TestBed.inject(StateService);
      stateService.annotationGroups$ = of(mockAnnotationList);

      const subject: any = TestBed.inject(RecommendedItemsSearchService);
      let emits = [];

      subject.getAnnotationSourceNames().subscribe((results) => (emits = results));

      expect(emits).toEqual([
        {
          annotationGroupId: 'abc123',
          sourceName: 'Duplex 456',
          count: 2,          
        },
        {
          annotationGroupId: 'abc1415',
          sourceName: 'Triplex 789',
          count: 3,      
        },
        {
          annotationGroupId: 'abc1213',
          sourceName: 'Triplex 789',
          count: 4,      
        },
      ]);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const subject: any = TestBed.inject(RecommendedItemsSearchService);
      const unsubscribeSpy = spyOn(subject.destroyed$, 'next');

      subject.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
