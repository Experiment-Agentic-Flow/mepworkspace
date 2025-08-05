import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as LibraryTakeoffAction from '../library-takeoff.actions';
import { LibraryTakeoffPanelFacade } from './library-takeoff-panel.facade';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('LibraryTakeoffPanelFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [LibraryTakeoffPanelFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('takeoffComitted', () => {
    it('should dispatch the size selected action containing the selected size', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
        },
      ];
      
      const subject = TestBed.inject(LibraryTakeoffPanelFacade);
      subject.takeoffCommitted(annotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(LibraryTakeoffAction.takeoffCommitted({ annotationGroups }));
    });
  });

});
