import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType, CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { ResultsToDraw } from '@hcworkspace/shared/estimating/autocount/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';
import { SharedGraphicalTakeoffApiService } from './shared-graphical-takeoff.api-service';

describe('SharedGraphicalTakeoffApiService', () => {
  let activeCanvasService: ActiveCanvasService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    const takeoffInProgress$ = of(undefined);
    activeCanvasService = MockService(ActiveCanvasService, {
      get takeoffInProgress() {
        return undefined;
      },
      get takeoffInProgress$() {
        return takeoffInProgress$;
      },
      setTakeoffInProgress: jasmine.createSpy('setTakeoffInProgress'),
      clearTakeoffInProgress: jasmine.createSpy('clearTakeoffInProgress'),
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

  it('takeoffInProgress$ should be sharedGraphicalTakeoffFacade.takeoffInProgress$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffInProgress$).toBe(sharedGraphicalTakeoffFacade.takeoffInProgress$);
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

  it('areAnnotationsHidden should be sharedGraphicalTakeoffFacade.areAnnotationsHidden', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.areAnnotationsHidden).toBe(sharedGraphicalTakeoffFacade.areAnnotationsHidden);
  });

  it('activeTool$ should be activeCanvasService.activeTool$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.canvasTool$).toBe(sharedGraphicalTakeoffFacade.canvasTool$);
  });

  it('loadedDrawingId$ should be sharedGraphicalTakeoffFacade.loadedDrawingId$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.loadedDrawingId$).toBe(sharedGraphicalTakeoffFacade.loadedDrawingId$);
  });

  it('takeoffInProgress should get sharedGraphicalTakeoffFacade.takeoffInProgress', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffInProgress).toBe(sharedGraphicalTakeoffFacade.takeoffInProgress);
  });

  it('takeoffQtyOrLinkChanged$ should get sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    expect(api.takeoffQtyOrLinkChanged$).toBe(sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$);
  });

  it('setCanvasTool should set canvas tool', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.setCanvasTool({ name: AnnotationGroupType.arrow }, false);

    expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith({ name: AnnotationGroupType.arrow }, false);
  });

  it('setTakeoffInProgress should set takeoff in progress', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    const takeoffInProgress = { takeoffId: 'takeoff-id' } as TakeoffInProgress;
    api.startTakeoff(takeoffInProgress);

    expect(sharedGraphicalTakeoffFacade.startTakeoff).toHaveBeenCalledWith(takeoffInProgress);
  });

  it('clearTakeoffInProgress should clear takeoff in progress', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.clearTakeoffInProgress();

    expect(sharedGraphicalTakeoffFacade.clearTakeoffInProgress).toHaveBeenCalled();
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

  it('drawSearchResults should call facade', async () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    await api.getExistingCounts([{ id: 'test' } as CountTakeoffAnnotation]);

    expect(sharedGraphicalTakeoffFacade.getExistingCounts).toHaveBeenCalledWith([
      { id: 'test' } as CountTakeoffAnnotation,
    ]);
  });

  it('cancel should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);
    const isExternal = true;

    api.cancelRun(isExternal);

    expect(sharedGraphicalTakeoffFacade.cancelRun).toHaveBeenCalledWith(isExternal);
  });

  it('disableTakeoffEditing should call facade', () => {
    const api = TestBed.inject(SharedGraphicalTakeoffApiService);

    api.disableTakeoffEditing(true);

    expect(sharedGraphicalTakeoffFacade.disableTakeoffEditing).toHaveBeenCalledWith(true);
  });
});
