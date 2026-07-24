import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import * as AutomaticFittingsActions from './automatic-fittings.actions';
import { AutomaticFittingsFacade } from './automatic-fittings.facade';
import * as AutomaticFittingsSelectors from './automatic-fittings.selectors';

describe('AutomaticFittingsFacade', () => {
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;

  beforeEach(() => {
    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      takeoffInProgress: signal(undefined),
    });

    TestBed.configureTestingModule({
      providers: [
        AutomaticFittingsFacade,
        provideMockStore(),
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
      ],
    });
  });

  it('should dispatch setAutoFittingsSupported when takeoff in progress state changes', () => {
    try {
      jest.useFakeTimers();
      const takeoffInProgress = signal<TakeoffInProgress>(undefined);
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockImplementation(takeoffInProgress);

      const storeMock = TestBed.inject(Store);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      TestBed.inject(AutomaticFittingsFacade);

      jest.runAllTimers(); // run effect
      expect(dispatchSpy).toHaveBeenCalledWith(
        AutomaticFittingsActions.setAutoFittingsSupported({ isSupported: false })
      );
      dispatchSpy.mockClear();

      takeoffInProgress.set({ isLinkToEstimatingStep: false } as TakeoffInProgress);
      jest.runAllTimers(); // run effect
      expect(dispatchSpy).toHaveBeenCalledWith(
        AutomaticFittingsActions.setAutoFittingsSupported({ isSupported: true })
      );
      dispatchSpy.mockClear();

      takeoffInProgress.set({ isLinkToEstimatingStep: true } as TakeoffInProgress);
      jest.runAllTimers(); // run effect
      expect(dispatchSpy).toHaveBeenCalledWith(
        AutomaticFittingsActions.setAutoFittingsSupported({ isSupported: false })
      );
    } finally {
      jest.useRealTimers();
    }
  });

  it('lineSegments$ should return the line segments stored in state', () => {
    const storeMock = TestBed.inject(Store);
    const lineSegments = <LengthTakeoffLineAnnotation[]>[{ id: '11' }, { id: '12' }];

    jest.spyOn(storeMock, 'select').mockImplementation((selector: any) => {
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
    const fittingsSolutions = <EstimateLineItem[]>[
      { id: '1', itemDescription: 'desc1' },
      { id: '2', itemDescription: 'desc2' },
    ];

    jest.spyOn(storeMock, 'select').mockImplementation((selector: any) => {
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

  it('addConnector() should dispatch a addConnector() action to set the connectors, lineSegments and groupInformation in state', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(AutomaticFittingsFacade);

    const payload = {
      connector: <LengthTakeoffCircleAnnotation>{},
      lineSegment: <LengthTakeoffLineAnnotation>{ id: '13' },
      groupInformation: { id: '15', description: 'desc' },
    };
    subject.addConnector(payload.connector, payload.lineSegment, payload.groupInformation);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AutomaticFittingsActions.addConnector(payload));
  });

  describe('removeLastConnector', () => {
    [
      {
        description: 'hasBend true and no ids',
        hasBend: true,
        connectorId: undefined,
        lineId: undefined,
        expected: { hasBend: true, connectorId: undefined, lineId: undefined },
      },
      {
        description: 'hasBend false and no ids',
        hasBend: false,
        connectorId: undefined,
        lineId: undefined,
        expected: { hasBend: false, connectorId: undefined, lineId: undefined },
      },
      {
        description: 'hasBend true and connectorId',
        hasBend: true,
        connectorId: 'connector-123',
        lineId: undefined,
        expected: { hasBend: true, connectorId: 'connector-123', lineId: undefined },
      },
      {
        description: 'hasBend true and lineId',
        hasBend: true,
        connectorId: undefined,
        lineId: 'line-456',
        expected: { hasBend: true, connectorId: undefined, lineId: 'line-456' },
      },
      {
        description: 'hasBend true and both ids',
        hasBend: true,
        connectorId: 'connector-123',
        lineId: 'line-456',
        expected: { hasBend: true, connectorId: 'connector-123', lineId: 'line-456' },
      },
      {
        description: 'hasBend false and connectorId',
        hasBend: false,
        connectorId: 'connector-789',
        lineId: undefined,
        expected: { hasBend: false, connectorId: 'connector-789', lineId: undefined },
      },
      {
        description: 'hasBend false and lineId',
        hasBend: false,
        connectorId: undefined,
        lineId: 'line-999',
        expected: { hasBend: false, connectorId: undefined, lineId: 'line-999' },
      },
      {
        description: 'hasBend false and both ids',
        hasBend: false,
        connectorId: 'connector-abc',
        lineId: 'line-xyz',
        expected: { hasBend: false, connectorId: 'connector-abc', lineId: 'line-xyz' },
      },
      {
        description: 'null connectorId',
        hasBend: true,
        connectorId: null,
        lineId: 'line-123',
        expected: { hasBend: true, connectorId: null, lineId: 'line-123' },
      },
      {
        description: 'null lineId',
        hasBend: false,
        connectorId: 'connector-123',
        lineId: null,
        expected: { hasBend: false, connectorId: 'connector-123', lineId: null },
      },
      {
        description: 'empty string connectorId',
        hasBend: true,
        connectorId: '',
        lineId: 'line-123',
        expected: { hasBend: true, connectorId: '', lineId: 'line-123' },
      },
      {
        description: 'empty string lineId',
        hasBend: false,
        connectorId: 'connector-123',
        lineId: '',
        expected: { hasBend: false, connectorId: 'connector-123', lineId: '' },
      },
    ].forEach((testCase) => {
      it(`should dispatch removeLastConnector action with ${testCase.description}`, () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jest.fn();
        const subject = TestBed.inject(AutomaticFittingsFacade);

        subject.removeLastConnector(testCase.hasBend, testCase.connectorId, testCase.lineId);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          AutomaticFittingsActions.removeLastConnector(testCase.expected)
        );
      });
    });
  });

  it('clearSolutionsFromState() should dispatch a clearSolutions() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(AutomaticFittingsFacade);

    subject.clearSolutionsFromState();

    expect(storeMock.dispatch).toHaveBeenCalledWith(AutomaticFittingsActions.clearSolutions());
  });

  it('setNextConnector() should dispatch a setNextConnector() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(AutomaticFittingsFacade);

    subject.setNextConnector(<any>{ id: 'next-connector' });

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      AutomaticFittingsActions.setNextConnector({ nextConnector: <any>{ id: 'next-connector' } })
    );
  });
});
