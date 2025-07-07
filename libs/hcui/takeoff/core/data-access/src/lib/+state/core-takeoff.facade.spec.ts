import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject, ReplaySubject } from 'rxjs';
import { signal } from '@angular/core';
import * as CoreTakeoffAction from './core-takeoff.actions';
import { CoreTakeoffFacade } from './core-takeoff.facade';
import * as TakeoffSelectors from './core-takeoff.selectors';
import * as TakeoffMeasureAction from './takeoff-measure/takeoff-measure.actions';
import * as TakeoffPanelAction from './takeoff-panel/takeoff-panel.actions';
import * as TakeoffPanelQuery from './takeoff-panel/takeoff-panel.selectors';

describe('CoreTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  // Create a mock for FeatureFlagsApi
  class MockFeatureFlagsApi implements Partial<FeatureFlagsApi> {
    featureFlagData$ = new BehaviorSubject({} as FeatureToggleData).asObservable();
    isUkLicenseFlag$ = new BehaviorSubject(false).asObservable();
    isUkLicense = signal(false);
    isEmsV4$ = new BehaviorSubject(false).asObservable();
    flagsLoaded$ = new BehaviorSubject(true).asObservable();
    isNALicenseFlag$ = new BehaviorSubject(true).asObservable();
    isEUContent$ = new BehaviorSubject(false).asObservable();

    getFlagStatus(featureFlagName: string) {
      // Return a mock signal that returns false by default
      return signal(false);
    }
  }

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        CoreTakeoffFacade,
        provideMockStore({}),
        provideMockActions(() => actions$),
        { provide: FeatureFlagsApi, useClass: MockFeatureFlagsApi },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
    jest.restoreAllMocks();
  });

  describe('activeTakeoff$', () => {
    it('should emit the currently active takeoff', () => {
      const activeTakeoff = <any>{
        count: 1,
        length: 2,
        measureType: ItemMeasureType.Length,
      };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, activeTakeoff);

      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits[0]).toEqual(activeTakeoff);
    });

    it('should emit when there is no currently active takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, null);

      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits[0]).toEqual(null);
    });
  });

  describe('measureTypeChanged$', () => {
    it('should emit when the measureType is changed', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.measureTypeChanged$.subscribe((measureType) => emits.push(measureType));

      actions$.next(CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Count }));

      expect(emits[0]).toEqual({ measureType: 'count', type: CoreTakeoffAction.measureTypeChanged.type });
    });

    it('should emit when the measureType is selected', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.measureTypeChanged$.subscribe((measureType) => emits.push(measureType));

      actions$.next(TakeoffMeasureAction.measureTypeSelected({ measureType: ItemMeasureType.Count }));

      expect(emits[0]).toEqual({ measureType: 'count', type: TakeoffMeasureAction.measureTypeSelected.type });
    });
  });

  describe('contentLoadFailed$', () => {
    [true, false].forEach((testCase) => {
      it('should return the contentLoadFailed from takeoff-panel state', (done) => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const storeMock = TestBed.inject(MockStore);
        storeMock.overrideSelector(TakeoffPanelQuery.getContentLoadFailed, testCase);

        subject.contentLoadFailed$.subscribe((value) => {
          expect(value).toEqual(testCase);
          done();
        });
      });
    });
  });

  describe('takeoffStarted$', () => {
    it('should emit when takeoff details have been loaded', () => {
      const activeTakeoff = <any>{ count: 1, length: 2 };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, activeTakeoff);
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.takeoffStarted$.subscribe((success) => emits.push(success));

      actions$.next(
        CoreTakeoffAction.detailsLoaded(<any>{
          catalog: Catalog.AssemblyLibrary,
          itemId: '',
        })
      );

      expect(emits[0]).toEqual(activeTakeoff);
    });

    describe('takeoffFinished$', () => {
      it('should emit when the panel is cancelled', () => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const emits = [];

        subject.takeoffFinished$.subscribe((emit) => emits.push(emit));

        actions$.next(TakeoffPanelAction.panelCancelled());

        expect(emits.length).toEqual(1);
      });

      it('should emit when the panel is closed', () => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const emits = [];

        subject.takeoffFinished$.subscribe((emit) => emits.push(emit));

        actions$.next(TakeoffPanelAction.panelClosed());

        expect(emits.length).toEqual(1);
      });

      it('should emit when takeoff is commited successfully', () => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const emits = [];

        subject.takeoffFinished$.subscribe((emit) => emits.push(emit));

        actions$.next(CoreTakeoffAction.takeoffCommitSuccess());

        expect(emits.length).toEqual(1);
      });

      it('should emit when takeoff is edited successfully', () => {
        const subject = TestBed.inject(CoreTakeoffFacade);
        const emits = [];

        subject.takeoffFinished$.subscribe((emit) => emits.push(emit));

        actions$.next(CoreTakeoffAction.takeoffEditSuccess());

        expect(emits.length).toEqual(1);
      });
    });

    it('should NOT continue to emit when takeoff details change', () => {
      const takeofSubject = new BehaviorSubject(<any>{ count: 1, length: 2 });

      const storeMock = TestBed.inject(MockStore);
      jest.spyOn(storeMock, 'select').mockReturnValue(takeofSubject.asObservable());

      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.takeoffStarted$.subscribe((success) => emits.push(success));

      actions$.next(
        CoreTakeoffAction.detailsLoaded(<any>{
          catalog: Catalog.AssemblyLibrary,
          itemId: '',
        })
      );

      takeofSubject.next({ count: 2, length: 2 });

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual({ count: 1, length: 2 });
    });
  });

  describe('takeoffSuccess$', () => {
    it('should emit when the takeoff commit was successful', () => {
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];

      subject.takeoffSuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(CoreTakeoffAction.takeoffCommitSuccess());

      expect(emits.length).toEqual(1);
    });
  });

  describe('showHvacTakeoff$', () => {
    it('should return true when estimate industry is HVAC', () => {
      const storeMock = TestBed.inject(MockStore);
      const hvacEstimate = { industry: Industry.HVAC, id: '123' };
      const observable = new BehaviorSubject(hvacEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showHvacTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(true);
    });

    it('should return false when estimate industry is not HVAC', () => {
      const storeMock = TestBed.inject(MockStore);
      let electricalEstimate = { industry: Industry.Electrical, id: '456' };
      const observable = new BehaviorSubject(electricalEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showHvacTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });

    it('should return false when selected estimate is null', () => {
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(null);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showHvacTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });

    it('should handle estimate with missing industry property', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const incompleteEstimate = { id: '789' };
      const observable = new BehaviorSubject(incompleteEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showHvacTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });
  });

  describe('showAssembliesTakeoff$', () => {
    it('should return false when estimate industry is HVAC', () => {
      const storeMock = TestBed.inject(MockStore);
      const hvacEstimate = { industry: Industry.HVAC, id: '123' };
      const observable = new BehaviorSubject(hvacEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showAssembliesTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });

    it('should return true when estimate industry is not HVAC', () => {
      const storeMock = TestBed.inject(MockStore);
      const electricalEstimate = { industry: Industry.Electrical, id: '456' };
      const observable = new BehaviorSubject(electricalEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showAssembliesTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(true);
    });

    it('should return false when selected estimate is null', () => {
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(null);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showAssembliesTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });

    it('should handle estimate with missing industry property', () => {
      const incompleteEstimate = { id: '789' };
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(incompleteEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showAssembliesTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(true);
    });
  });

  describe('showEstimateAssembliesTakeoff$', () => {
    it('should return false when estimate industry is HVAC', () => {
      const storeMock = TestBed.inject(MockStore);
      const hvacEstimate = { industry: Industry.HVAC, id: '123' };
      const observable = new BehaviorSubject(hvacEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showEstimateAssembliesTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });

    it('should return true when estimate industry is not HVAC', () => {
      const storeMock = TestBed.inject(MockStore);
      const electricalEstimate = { industry: Industry.Electrical, id: '456' };
      const observable = new BehaviorSubject(electricalEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showEstimateAssembliesTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(true);
    });

    it('should return false when selected estimate is null', () => {
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(null);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showEstimateAssembliesTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });

    it('should handle estimate with missing industry property', () => {
      const incompleteEstimate = { id: '789' };
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(incompleteEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showEstimateAssembliesTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(true);
    });
  });

  describe('showRecommendedTakeoff$', () => {    
    it('should return false when estimate industry is not Electrical', () => {
      const hvacEstimate = { industry: Industry.HVAC, id: '123' };
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(hvacEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showRecommendedTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });

    it('should return true when estimate industry is Electrical', () => {
      const electricalEstimate = { industry: Industry.Electrical, id: '456' };    
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(electricalEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showRecommendedTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(true);
    });

    it('should not emit when selected estimate is null', () => {
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(null);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showRecommendedTakeoff$.subscribe((value) => emits.push(value));

      // Should have no emits due to filter(Boolean) operator
      expect(emits).toEqual([]);
    });

    it('should return false when estimate has missing industry property', () => {
      const incompleteEstimate = { id: '101' };
      const storeMock = TestBed.inject(MockStore);
      const observable = new BehaviorSubject(incompleteEstimate);
      jest.spyOn(storeMock, 'select').mockReturnValue(observable);

      const subject = TestBed.inject(CoreTakeoffFacade);

      const emits = [];
      subject.showRecommendedTakeoff$.subscribe((value) => emits.push(value));

      expect(emits[0]).toEqual(false);
    });
  });  

  describe('isAutoFittingsEnabled$', () => {
    it('should be true when drawing is selected and measure type is Length', () => {
      const storeMock = TestBed.inject(MockStore);
      
      const drawingSubject = new BehaviorSubject({ id: 'drawing-123' });
      const estimateIdSubject = new BehaviorSubject('estimate-456');
      const takeoffSubject = new BehaviorSubject(<any>{
        measureType: ItemMeasureType.Length
      });
      
      jest.spyOn(storeMock, 'select').mockImplementation((selector) => {
        if (selector === TakeoffSelectors.getSelectedDrawing) return drawingSubject.asObservable();
        if (selector === TakeoffSelectors.getSelectedEstimateId) return estimateIdSubject.asObservable();
        if (selector === TakeoffSelectors.getTakeoff) return takeoffSubject.asObservable();
        return new BehaviorSubject(null).asObservable();
      });
      
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.isAutoFittingsEnabled$.subscribe(value => emits.push(value));
      
      expect(emits[0]).toEqual(true);
    });

    it('should be false when drawing is not selected but measure type is Length', () => {
      const storeMock = TestBed.inject(MockStore);
      
      const sameId = 'same-id-123';
      const drawingSubject = new BehaviorSubject({ id: sameId });
      const estimateIdSubject = new BehaviorSubject(sameId);
      
      const takeoffSubject = new BehaviorSubject(<any>{
        measureType: ItemMeasureType.Length
      });
      
      jest.spyOn(storeMock, 'select').mockImplementation((selector) => {
        if (selector === TakeoffSelectors.getSelectedDrawing) return drawingSubject.asObservable();
        if (selector === TakeoffSelectors.getSelectedEstimateId) return estimateIdSubject.asObservable();
        if (selector === TakeoffSelectors.getTakeoff) return takeoffSubject.asObservable();
        return new BehaviorSubject(null).asObservable();
      });
      
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.isAutoFittingsEnabled$.subscribe(value => emits.push(value));
      
      expect(emits[0]).toEqual(false);
    });

    it('should be false when drawing is selected but measure type is not Length', () => {
      const storeMock = TestBed.inject(MockStore);
      
      const drawingSubject = new BehaviorSubject({ id: 'drawing-123' });
      const estimateIdSubject = new BehaviorSubject('estimate-456');
      
      const takeoffSubject = new BehaviorSubject(<any>{
        measureType: ItemMeasureType.Count
      });
      
      jest.spyOn(storeMock, 'select').mockImplementation((selector) => {
        if (selector === TakeoffSelectors.getSelectedDrawing) return drawingSubject.asObservable();
        if (selector === TakeoffSelectors.getSelectedEstimateId) return estimateIdSubject.asObservable();
        if (selector === TakeoffSelectors.getTakeoff) return takeoffSubject.asObservable();
        return new BehaviorSubject(null).asObservable();
      });
      
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.isAutoFittingsEnabled$.subscribe(value => emits.push(value));
      
      expect(emits[0]).toEqual(false);
    });

    it('should be false when drawing is null', () => {
      const storeMock = TestBed.inject(MockStore);
      
      const drawingSubject = new BehaviorSubject(null);
      const estimateIdSubject = new BehaviorSubject('estimate-456');
      
      const takeoffSubject = new BehaviorSubject(<any>{
        measureType: ItemMeasureType.Length
      });
      
      jest.spyOn(storeMock, 'select').mockImplementation((selector) => {
        if (selector === TakeoffSelectors.getSelectedDrawing) return drawingSubject.asObservable();
        if (selector === TakeoffSelectors.getSelectedEstimateId) return estimateIdSubject.asObservable();
        if (selector === TakeoffSelectors.getTakeoff) return takeoffSubject.asObservable();
        return new BehaviorSubject(null).asObservable();
      });
      
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.isAutoFittingsEnabled$.subscribe(value => emits.push(value));
      
      expect(emits[0]).toEqual(false);
    });

    it('should be false when active takeoff is null', () => {
      const storeMock = TestBed.inject(MockStore);
      
      const drawingSubject = new BehaviorSubject({ id: 'drawing-123' });
      const estimateIdSubject = new BehaviorSubject('estimate-456');
      
      const takeoffSubject = new BehaviorSubject(null);
      
      jest.spyOn(storeMock, 'select').mockImplementation((selector) => {
        if (selector === TakeoffSelectors.getSelectedDrawing) return drawingSubject.asObservable();
        if (selector === TakeoffSelectors.getSelectedEstimateId) return estimateIdSubject.asObservable();
        if (selector === TakeoffSelectors.getTakeoff) return takeoffSubject.asObservable();
        return new BehaviorSubject(null).asObservable();
      });
      
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.isAutoFittingsEnabled$.subscribe(value => emits.push(value));
      
      expect(emits[0]).toEqual(false);
    });

    it('should update when selected drawing changes', () => {
      const storeMock = TestBed.inject(MockStore);
      
      const drawingSubject = new BehaviorSubject({ id: 'same-id' });
      const estimateIdSubject = new BehaviorSubject('same-id');
      
      const takeoffSubject = new BehaviorSubject(<any>{
        measureType: ItemMeasureType.Length
      });
      
      jest.spyOn(storeMock, 'select').mockImplementation((selector) => {
        if (selector === TakeoffSelectors.getSelectedDrawing) return drawingSubject.asObservable();
        if (selector === TakeoffSelectors.getSelectedEstimateId) return estimateIdSubject.asObservable();
        if (selector === TakeoffSelectors.getTakeoff) return takeoffSubject.asObservable();
        return new BehaviorSubject(null).asObservable();
      });
      
      const subject = TestBed.inject(CoreTakeoffFacade);
      const emits = [];
      subject.isAutoFittingsEnabled$.subscribe(value => emits.push(value));
      
      // Should be false initially (same IDs)
      expect(emits[0]).toEqual(false);
      
      // Update the drawing to have a different ID
      drawingSubject.next({ id: 'different-id' });
      
      // Should be true after update (different IDs and Length measure type)
      expect(emits[1]).toEqual(true);
    });
  });

  describe('updateTakeoffCount', () => {
    it('should dispatch an action to update the takeoff count', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.updateTakeoffCount(1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffCount({ quantity: 1 }));
    });
  });

  describe('updateTakeoffLength', () => {
    it('should dispatch an action to update the takeoff length', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.updateTakeoffLength(1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffLength({ quantity: 1 }));
    });
  });

  describe('measureTypeChanged', () => {
    it('should dispatch an action to update the measureType with isLengthAndCount defaulting to false when not specified', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.measureTypeChanged(ItemMeasureType.Count);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Count, isLengthAndCount: false })
      );
    });

    it('should dispatch an action to update the measureType with isLengthAndCount set to the value when specified', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.measureTypeChanged(ItemMeasureType.Length, true);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        CoreTakeoffAction.measureTypeChanged({ measureType: ItemMeasureType.Length, isLengthAndCount: true })
      );
    });
  });

  describe('cancelTakeoff', () => {
    it('should dispatch an action to cancel takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.cancelTakeoff();

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.cancelTakeoff());
    });
  });

  describe('commitTakeoff', () => {
    it('should dispatch an action to commit takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.commitTakeoff();

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.commitTakeoff());
    });
  });

  describe('catalogNumberUpdated', () => {
    it('should dispatch an action to update catalog number', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const catalogNumber = '1234';
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.catalogNumberUpdated(catalogNumber);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.catalogNumberUpdated({ catalogNumber }));
    });
  });

  describe('descriptionUpdated', () => {
    it('should dispatch an action to update description', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const description = 'desc';
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.descriptionUpdated(description);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.descriptionUpdated({ description }));
    });
  });

  describe('itemTypeUpdated', () => {
    it('should dispatch an action to update item type', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const itemType = 'itemType';
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.itemTypeUpdated(itemType);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.itemTypeUpdated({ itemType }));
    });
  });

  describe('manufacturerUpdated', () => {
    it('should dispatch an action to update manufacturer', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const manufacturer = 'manufacturer';
      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.manufacturerUpdated(manufacturer);

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.manufacturerUpdated({ manufacturer }));
    });
  });

  describe('generateNewItemId', () => {
    it('should dispatch an action to generate a new item id', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jest.fn();

      const subject = TestBed.inject(CoreTakeoffFacade);
      subject.generateNewItemId();

      expect(storeMock.dispatch).toHaveBeenCalledWith(CoreTakeoffAction.generateNewItemId());
    });
  });
});
