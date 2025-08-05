import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CustomItemsTakeoffPanelFacade } from './custom-items-takeoff-panel.facade';
import * as customItemTakeoffPanelActions from './custom-items-takeoff-panel.actions';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('CustomItemsTakeoffPanelFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [CustomItemsTakeoffPanelFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should dispatch takeoffCommitted action', () => {
    const storeMock = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(CustomItemsTakeoffPanelFacade);
    const mockAnnotationGroups = [{ id: 'group1' } as AnnotationGroup, { id: 'group2' } as AnnotationGroup];

    subject.takeoffCommitted(mockAnnotationGroups);

    expect(dispatchSpy).toHaveBeenCalledWith(
      customItemTakeoffPanelActions.takeoffCommitted({ annotationGroups: mockAnnotationGroups })
    );
  });
});
