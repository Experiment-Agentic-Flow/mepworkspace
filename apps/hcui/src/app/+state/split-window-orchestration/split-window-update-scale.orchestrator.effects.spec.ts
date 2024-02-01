import { TestBed } from '@angular/core/testing';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { SplitWindowUpdateScaleOrchestratorEffects } from './split-window-update-scale.orchestrator.effects';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import * as SplitPrimaryDrawingBroadcastActions from '@hcworkspace/hcui/split-primary-drawing/data-access';
import * as TakeoffOrchestratorActions from '@hcworkspace/takeoff/orchestrator/data-access';
import { hot } from 'jasmine-marbles';
import { BehaviorSubject } from 'rxjs';

describe('SplitWindowUpdateScaleOrchestratorEffects', () => {
  let actions$;
  let effects: SplitWindowUpdateScaleOrchestratorEffects;
  let broadcastService: BroadcastService;
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let coreTakeoffFacade: CoreTakeoffFacade;

  beforeEach(async () => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = new BehaviorSubject<boolean>(false);

    coreTakeoffFacade = MockService(CoreTakeoffFacade);
    coreTakeoffFacade.takeoffStarted$ = new BehaviorSubject<ActiveTakeoff>({
      id: '12354',
    } as ActiveTakeoff);

    await TestBed.configureTestingModule({
      providers: [
        { provide: BroadcastService, useValue: broadcastService },
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
        { provide: CoreTakeoffFacade, useValue: coreTakeoffFacade },
        SplitWindowUpdateScaleOrchestratorEffects,
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(SplitWindowUpdateScaleOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastUpdateScale$', () => {
    it('should call TakeoffOrchestratorActions.updateScale when have featureSplitPrimaryDrawing', () => {
      actions$ = hot('a', {
        a: SplitPrimaryDrawingBroadcastActions.broadcastUpdateScale({ drawingId: 'test', scaleMultiplier: 1.4 }),
      });

      const expected = hot('a', {
        a: TakeoffOrchestratorActions.updateScale({ drawingId: 'test', scaleMultiplierRatio: 1.4 }),
      });
      expect(effects.broadcastUpdateScale$).toBeObservable(expected);
    });
  });
});
