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

  it('removeLastConnector() should dispatch a removeLastConnector() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(AutomaticFittingsFacade);

    subject.removeLastConnector(false);

    expect(storeMock.dispatch).toHaveBeenCalledWith(AutomaticFittingsActions.removeLastConnector({ hasBend: false }));
  });

  it('clearSolutionsFromState() should dispatch a clearSolutions() action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(AutomaticFittingsFacade);

    subject.clearSolutionsFromState();

    expect(storeMock.dispatch).toHaveBeenCalledWith(AutomaticFittingsActions.clearSolutions());
  });
});
