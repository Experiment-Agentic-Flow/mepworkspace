import { TestBed } from '@angular/core/testing';
import { StoreModule, Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';
import { GraphicalTakeoffFacade } from './graphical-takeoff.facade';
import { GraphicalTakeoffEntity } from './graphical-takeoff.models';
import { State } from './graphical-takeoff.reducer';

interface TestSchema {
  graphicalTakeoff: State;
}

describe('GraphicalTakeoffFacade', () => {
  let facade: GraphicalTakeoffFacade;
  let store: Store<TestSchema>;
  const createGraphicalTakeoffEntity = (id: string, name = ''): GraphicalTakeoffEntity => ({
    id,
    name: name || `name-${id}`,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [GraphicalTakeoffFacade, provideMockStore()],
    });
  });

  it('saveAnnotations() should dispatch saveAnnotations action', async () => {
    const storeStub = TestBed.inject(Store);
    const dispatchSpy = spyOn(storeStub, 'dispatch');
    const subject = TestBed.inject(GraphicalTakeoffFacade);
    const annotationGroup = <any>{
      drawingId: 'drawing-id',
      estimateId: 'estimate-id',
      estimateLineItemId: 'estimateLineItemId',
      id: 'id',
      annotations: [],
    };

    subject.saveAnnotations(annotationGroup);
    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(
      GraphicalTakeoffActions.saveAnnotations({ annotationGroup: annotationGroup })
    );
  });
});
