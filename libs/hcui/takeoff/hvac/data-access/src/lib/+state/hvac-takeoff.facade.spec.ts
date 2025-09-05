import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { HvacTakeoffFacade } from './hvac-takeoff.facade';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('AssemblyTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [HvacTakeoffFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(HvacTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  describe('takeoffContentSelected', () => {
    it('should dispatch the content selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(HvacTakeoffFacade);
      subject.contentSelected('catalog', 'item-id');

      expect(dispatchSpy).toHaveBeenCalledWith(
        HvacTakeoffAction.contentSelected({catalog: 'catalog', itemId: 'item-id'})
      );
    });
  });

  describe('takeoffCommitted', () => {
    it('should dispatch the content committed action with annotationGroups', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
        },
      ];

      const subject = TestBed.inject(HvacTakeoffFacade);
      subject.takeoffCommitted(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(HvacTakeoffAction.takeoffCommitted({ annotationGroups }));
    });

    it('should dispatch the content committed action with null', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(HvacTakeoffFacade);
      subject.takeoffCommitted();

      expect(dispatchSpy).toHaveBeenCalledWith(HvacTakeoffAction.takeoffCommitted(null));
    });
  });
});