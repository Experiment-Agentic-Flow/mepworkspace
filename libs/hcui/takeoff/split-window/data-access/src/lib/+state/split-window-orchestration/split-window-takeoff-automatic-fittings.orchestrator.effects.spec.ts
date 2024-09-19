import { TestBed } from '@angular/core/testing';
import { SplitWindowDrawingFacade } from '../split-window-drawing.facade';
import {
  AutomaticFittingsActions,
  AutomaticFittingsBroadcastActions,
  AutomaticFittingsToggleActions,
  AutomaticFittingsToggleBroadcastActions,
} from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import {
  LengthTakeoffCircleAnnotation,
  LengthTakeoffLineAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject } from 'rxjs';
import { SplitWindowTakeoffAutomaticFittingsOrchestratorEffects } from './split-window-takeoff-automatic-fittings.orchestrator.effects';

describe('SplitWindowTakeoffAutomaticFittingsOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowTakeoffAutomaticFittingsOrchestratorEffects;
  let broadcastService: BroadcastService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);

    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    splitWindowDrawingFacade.isWindowDrawingDetached$ = new BehaviorSubject<boolean>(false);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },

        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        SplitWindowTakeoffAutomaticFittingsOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowTakeoffAutomaticFittingsOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('generateFittingsToggleInit$', () => {
    it('should publish AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggleInit through broadcastService when isWindowDrawingDetached is true', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: AutomaticFittingsToggleActions.generateFittingsToggleInit(),
      });

      effects.generateFittingsToggleInit$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggleInit()
        );
      });
    });

    it('should NOT publish AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggleInit through broadcastService when isWindowDrawingDetached is false', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      actions$ = hot('a', {
        a: AutomaticFittingsToggleActions.generateFittingsToggleInit(),
      });

      effects.generateFittingsToggleInit$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('generateFittingsToggled$', () => {
    it('should publish AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggled through broadcastService when isWindowDrawingDetached is true', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: AutomaticFittingsToggleActions.generateFittingsToggled(),
      });

      effects.generateFittingsToggled$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggled()
        );
      });
    });

    it('should NOT publish AutomaticFittingsToggleBroadcastActions.broadcastGenerateFittingsToggled through broadcastService when isWindowDrawingDetached is false', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      actions$ = hot('a', {
        a: AutomaticFittingsToggleActions.generateFittingsToggled(),
      });

      effects.generateFittingsToggled$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('addConnector$', () => {
    it('should publish AutomaticFittingsBroadcastActions.broadcastAddConnector through broadcastService when isWindowDrawingDetached is true', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: AutomaticFittingsActions.addConnector({
          connector: <LengthTakeoffCircleAnnotation>{ id: '1' },
          lineSegment: <LengthTakeoffLineAnnotation>{ id: '9' },
          groupInformation: undefined,
        }),
      });

      effects.addConnector$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          AutomaticFittingsBroadcastActions.broadcastAddConnector({
            connector: <LengthTakeoffCircleAnnotation>{ id: '1' },
            lineSegment: <LengthTakeoffLineAnnotation>{ id: '9' },
            groupInformation: undefined,
          })
        );
      });
    });

    it('should NOT publish AutomaticFittingsBroadcastActions.broadcastAddConnector through broadcastService when isWindowDrawingDetached is false', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      actions$ = hot('a', {
        a: AutomaticFittingsActions.addConnector({
          connector: <LengthTakeoffCircleAnnotation>{ id: '1' },
          lineSegment: <LengthTakeoffLineAnnotation>{ id: '9' },
          groupInformation: undefined,
        }),
      });

      effects.addConnector$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('removeLastConnector$', () => {
    it('should publish AutomaticFittingsBroadcastActions.broadcastRemoveLastConnector through broadcastService when isWindowDrawingDetached is true', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: AutomaticFittingsActions.removeLastConnector(),
      });

      effects.removeLastConnector$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          AutomaticFittingsBroadcastActions.broadcastRemoveLastConnector()
        );
      });
    });

    it('should NOT publish AutomaticFittingsBroadcastActions.broadcastRemoveLastConnector through broadcastService when isWindowDrawingDetached is false', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      actions$ = hot('a', {
        a: AutomaticFittingsActions.removeLastConnector(),
      });

      effects.removeLastConnector$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });

  describe('clearSolutions$', () => {
    it('should publish AutomaticFittingsBroadcastActions.broadcastClearSolutions through broadcastService when isWindowDrawingDetached is true', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(true);
      actions$ = hot('a', {
        a: AutomaticFittingsActions.clearSolutions(),
      });

      effects.clearSolutions$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          AutomaticFittingsBroadcastActions.broadcastClearSolutions()
        );
      });
    });

    it('should NOT publish AutomaticFittingsBroadcastActions.broadcastClearSolutions through broadcastService when isWindowDrawingDetached is false', () => {
      jest.spyOn(broadcastService, 'publish');
      (splitWindowDrawingFacade.isWindowDrawingDetached$ as BehaviorSubject<boolean>).next(false);
      actions$ = hot('a', {
        a: AutomaticFittingsActions.clearSolutions(),
      });

      effects.clearSolutions$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).not.toHaveBeenCalled();
      });
    });
  });
});
