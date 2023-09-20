import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { AutomaticFittingsFacade } from './automatic-fittings.facade';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import * as AutomaticFittingsSelectors from './automatic-fittings.selectors';
import { of } from 'rxjs';
import { LengthTakeoffCircleAnnotation, LengthTakeoffLineAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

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

  it('lineSegments$ should return the line segments stored in state', () => {
    const storeMock = TestBed.inject(Store);
    const lineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '11' }, { id: '12' }];

    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === AutomaticFittingsSelectors.getLineSegments) {
        return of(lineSegments);
      }
      return of([]);
    });

    const subject = TestBed.inject(AutomaticFittingsFacade);

    const emits = [];
    subject.lineSegments$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(lineSegments);
  });

  it('fittingsSolutions$ should return the fittings solutions stored in state', () => {
    const storeMock = TestBed.inject(Store);
    const fittingsSolutions = <EstimateLineItem[]>[{ id: '1', itemDescription:'desc1' }, { id: '2',  itemDescription:'desc2' }];

    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === AutomaticFittingsSelectors.getFittingsSolutions) {
        return of(fittingsSolutions);
      }
      return of([]);
    });

    const subject = TestBed.inject(AutomaticFittingsFacade);

    const emits = [];
    subject.fittingsSolutions$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(fittingsSolutions);
  });

  it('connectorToSolve$ should return the connector to solve stored in state', () => {
    const storeMock = TestBed.inject(Store);
    const connectorToSolve = <LengthTakeoffCircleAnnotation>{ id: '11' };

    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === AutomaticFittingsSelectors.getConnectorToSolve) {
        return of(connectorToSolve);
      }
      return of([]);
    });

    const subject = TestBed.inject(AutomaticFittingsFacade);

    const emits = [];
    subject.connectorToSolve$.subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual(connectorToSolve);
  });

  it('addConnector() should dispatch a addConnector() action to set the connectors, lineSegments and groupInformation in state', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AutomaticFittingsFacade);

    const payload = {
      connector: <LengthTakeoffCircleAnnotation>{},
      lineSegment: <LengthTakeoffLineAnnotation>{ id: '13' },
      groupInformation: { id: '15', description: 'desc' },
    };
    subject.addConnector(payload.connector, payload.lineSegment, payload.groupInformation);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AutomaticFittingsActions.addConnector(payload));
  });

  it('removeLastConnector() should dispatch a removeLastConnector() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AutomaticFittingsFacade);

    subject.removeLastConnector();

    expect(storeMock.dispatch).toHaveBeenCalledWith(AutomaticFittingsActions.removeLastConnector());
  });

  it('clearSolutionsFromState() should dispatch a clearSolutions() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(AutomaticFittingsFacade);

    subject.clearSolutionsFromState();

    expect(storeMock.dispatch).toHaveBeenCalledWith(AutomaticFittingsActions.clearSolutions());
  });
});
