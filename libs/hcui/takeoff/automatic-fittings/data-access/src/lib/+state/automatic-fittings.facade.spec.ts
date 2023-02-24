import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { AutomaticFittingsFacade } from './automatic-fittings.facade';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import * as AutomaticFittingsSelectors from './automatic-fittings.selectors';
import { of } from 'rxjs';

describe('AutomaticFittingsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutomaticFittingsFacade, provideMockStore()],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(AutomaticFittingsFacade);
    expect(subject).toBeTruthy();
  });

  it('setNodeSolverResults() should dispatch a setNodeSolverResults() action to set the node response from Node Solver in state', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AutomaticFittingsFacade);

    const nodeSolverResults = <any>[{ connectorId: '1234', bendAngle: 90 }];
    subject.setNodeSolverResults(nodeSolverResults);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AutomaticFittingsActions.setNodeSolverResults({ nodeSolverResults: nodeSolverResults })
    );
  });

  it('nodeResponse$ should return the response value from Node Solver', () => {
    const storeMock = TestBed.inject(Store);
    const nodeResponse = <any>[{ connectorId: '1234', bendAngle: 90 }];

    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === AutomaticFittingsSelectors.getNodeSolverResults) {
        return of(nodeResponse);
      }
      return of([]);
    });

    const subject = TestBed.inject(AutomaticFittingsFacade);

    const emits = [];
    subject.nodeSolverResults$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(nodeResponse);
  });
});
