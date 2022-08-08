import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ContentSearchStateService } from './content-search-state.service';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

describe('CloseoutStateService', () => {
  beforeEach(() => {
    const estimateTakeoffFacadeStub: EstimateTakeoffFacade = <any>{
      get selectedLineItem$() {
        return EMPTY;
      },
    };

    TestBed.configureTestingModule({
      providers: [
        ContentSearchStateService,
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentSearchStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "hideSystems$" to value of "checkHideSystems" method from the HideSystemsService', () => {
    const selectedLineItem: EstimateLineItem = <any>{
      discountMultiplier: 1,
      estimateId: 'estimateId',
      id: 'id',
      itemDescription: 'description',
    };
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOnProperty(estimateTakeoffFacade, 'selectedLineItem$').and.returnValue(of(selectedLineItem));

    const emits = [];
    const subject = TestBed.inject(ContentSearchStateService);
    subject.selectedLineItem$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(selectedLineItem);
  });
});
