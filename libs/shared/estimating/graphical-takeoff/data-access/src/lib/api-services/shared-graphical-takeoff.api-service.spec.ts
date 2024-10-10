import { TestBed } from '@angular/core/testing';
import { ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { NextTakeoff } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';
import { SharedGraphicalTakeoffApiService } from './shared-graphical-takeoff.api-service';

describe('SharedGraphicalTakeoffApiService', () => {
  let activeCanvasService: ActiveCanvasService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    const nextTakeoff$ = of(undefined);
    activeCanvasService = MockService(ActiveCanvasService, {
      get nextTakeoff() {
        return undefined;
      },
      get nextTakeoff$() {
        return nextTakeoff$;
      },
      setNextTakeoff: jasmine.createSpy('setNextTakeoff'),
      clearNextTakeoff: jasmine.createSpy('clearNextTakeoff'),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      loadedDrawingId$: of('drawing-id'),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffApiService,
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    });
  });

  it('nextTakeoff$ should be sharedGraphicalTakeoffFacade.nextTakeoff$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.nextTakeoff$).toBe(sharedGraphicalTakeoffFacade.nextTakeoff$);
  });

  it('isMigratingCompanyStylesInProgress$ should be sharedGraphicalTakeoffFacade.isMigratingCompanyStylesInProgress$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isMigratingCompanyStylesInProgress$).toBe(
      sharedGraphicalTakeoffFacade.isMigratingCompanyStylesInProgress$
    );
  });

  it('takeoffEditingDisabled should be sharedGraphicalTakeoffFacade.takeoffEditingDisabled', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffEditingDisabled).toBe(sharedGraphicalTakeoffFacade.takeoffEditingDisabled);
  });

  it('isInitializedCanvasManager$ should be sharedGraphicalTakeoffFacade.isInitializedCanvasManager$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isInitializedCanvasManager$).toBe(sharedGraphicalTakeoffFacade.isInitializedCanvasManager$);
  });

  it('isInitializedCanvasManager should be sharedGraphicalTakeoffFacade.isInitializedCanvasManager', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.isInitializedCanvasManager).toBe(sharedGraphicalTakeoffFacade.isInitializedCanvasManager);
  });

  it('activeTool$ should be activeCanvasService.activeTool$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.activeTool$).toBe(activeCanvasService.activeTool$);
  });

  it('loadedDrawingId$ should be sharedGraphicalTakeoffFacade.loadedDrawingId$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.loadedDrawingId$).toBe(sharedGraphicalTakeoffFacade.loadedDrawingId$);
  });

  it('nextTakeoff should get sharedGraphicalTakeoffFacade.nextTakeoff', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.nextTakeoff).toBe(sharedGraphicalTakeoffFacade.nextTakeoff);
  });

  it('takeoffQtyOrLinkChanged$ should get sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffQtyOrLinkChanged$).toBe(sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$);
  });

  it('setNextTakeoff should set next takeoff', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    const nextTakeoff = { takeoffId: 'takeoff-id' } as NextTakeoff;
    api.setNextTakeoff(nextTakeoff);

    expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith(nextTakeoff);
  });

  it('clearNextTakeoff should clear next takeoff', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.clearNextTakeoff();

    expect(sharedGraphicalTakeoffFacade.clearNextTakeoff).toHaveBeenCalled();
  });

  it('selectAnnotationsByTakeoffIds should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.selectAnnotationsByTakeoffIds(['takeoff-id'], false);

    expect(sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['takeoff-id'], false);
  });

  it('selectAnnotationsByGroupIds should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.selectAnnotationsByGroupIds(['group-id'], false);

    expect(sharedGraphicalTakeoffFacade.selectAnnotationsByGroupIds).toHaveBeenCalledWith(['group-id'], false);
  });

  it('drawSearchResults should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    const resultsToDraw = { searchId: 'testID', matches: [] } as ResultsToDraw;
    api.drawSearchResults(resultsToDraw);

    expect(sharedGraphicalTakeoffFacade.drawSearchResults).toHaveBeenCalledWith(resultsToDraw);
  });

  it('activateAutoRenameDrawingTool should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.activateAutoRenameDrawingTool();

    expect(sharedGraphicalTakeoffFacade.activateAutoRenameDrawingTool).toHaveBeenCalled();
  });

  it('activateAutoCountTool should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.activateAutoCountTool();

    expect(sharedGraphicalTakeoffFacade.activateAutoCountTool).toHaveBeenCalled();
  });

  it('activateAutoCountTool should call facade with optional parameter', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    const secondarySearchArea = {
      searchId: 'testID',
      centerX: 0,
      centerY: 0,
      height: 0,
      width: 0,
      orientation: 0,
    } as SecondarySearchArea;
    api.activateAutoCountTool(secondarySearchArea);

    expect(sharedGraphicalTakeoffFacade.activateAutoCountTool).toHaveBeenCalledWith(secondarySearchArea);
  });

  it('activateAutoCountMissedSymbolsTool should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.activateAutoCountMissedSymbolsTool();

    expect(sharedGraphicalTakeoffFacade.activateAutoCountMissedSymbolsTool).toHaveBeenCalled();
  });

  it('cancel should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    const isExternal = true;

    api.cancelRun(isExternal);

    expect(sharedGraphicalTakeoffFacade.cancelRun).toHaveBeenCalledWith(isExternal);
  });

  it('resetActiveTool should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.resetActiveTool();

    expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
  });

  it('disableTakeoffEditing should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.disableTakeoffEditing(true);

    expect(sharedGraphicalTakeoffFacade.disableTakeoffEditing).toHaveBeenCalledWith(true);
  });
});
