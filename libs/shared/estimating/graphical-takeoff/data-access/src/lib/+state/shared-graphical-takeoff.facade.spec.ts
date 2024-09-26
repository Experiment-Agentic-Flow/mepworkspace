import { TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { MODES, MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, Subject } from 'rxjs';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';

import {
  activateAddToRunTool,
  activateAutoCountMissedSymbolsTool,
  activateAutoCountTool,
  activateAutoRenameDrawingTool,
  cancelRun,
  changeCanvasMode,
  copy,
  disconnect,
  drawSearchResults,
  getExistingCounts,
  getExistingCountsResults,
  openLayerSelector,
  openStyleSelector,
  paste,
  resetActiveTool,
  selectAnnotationsByGroupIds,
  selectAnnotationsByTakeoffIds,
  setPendingCalibration,
  toggleAddersAndElevations,
  toggleAddImageNoProjectPopup,
  togglePolarOverride,
  uncountAnnotation,
  undoInRun,
} from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffFacade } from './shared-graphical-takeoff.facade';
import { PendingCalibration } from './shared-graphical-takeoff.reducer';

describe('SharedGraphicalTakeoffFacade', () => {
  let facade: SharedGraphicalTakeoffFacade;
  let actions$: Observable<any>;
  let activeCanvasService: ActiveCanvasService;
  let annotationsApi: AnnotationsApi;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService, {
      get nextTakeoff() {
        return undefined;
      },
      get nextTakeoff$() {
        return EMPTY;
      },
      get currentMultiPageRunInfo() {
        return null;
      },
    });
    spyOnAllFunctions(activeCanvasService);

    annotationsApi = MockService(AnnotationsApi, {
      get annotationQtyOrLinkChanged$() {
        return EMPTY;
      },
      get annotationGroups$() {
        return EMPTY;
      },
    });

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        SharedGraphicalTakeoffFacade,
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationsApi, useValue: annotationsApi },
        provideMockStore(),
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should exist', async () => {
    facade = TestBed.inject(SharedGraphicalTakeoffFacade);
    expect(facade).toBeDefined();
  });

  describe('nextTakeoff$', () => {
    it('should return the next takeoff', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.nextTakeoff$).toBe(activeCanvasService.nextTakeoff$);
    });
  });

  describe('nextTakeoff', () => {
    it('should return the next takeoff as readonly', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      expect(subject.nextTakeoff).toBe(activeCanvasService.nextTakeoff);
    });
  });

  describe('takeoffQtyOrLinkChanged', () => {
    it('should return the takeoff ids when annotation groups are saved and quantities or linked/unlinked status changed', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id-changed', estimateLineItemId: 'estimate-line-item-id' },
      ] as AnnotationGroup[]);
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: ['estimate-line-item-id'] });
        done();
      });
    });

    it('should return the takeoff ids when annotation groups that contain multiPageId are saved and quantities or linked/unlinked status changed and there is not a new multi page info', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id-changed', estimateLineItemId: 'estimate-line-item-id', multiPageId: 'multi-page-id' },
      ] as AnnotationGroup[]);
      const multiPageRunInfo = { isNew: false } as MultiPageRunInfo;
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo').and.returnValue(multiPageRunInfo);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: ['estimate-line-item-id'] });
        done();
      });
    });

    it('should return the takeoff ids when annotation groups that contain multiPageId are saved and quantities or linked/unlinked status changed and currentMultiPageRunInfo is null', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id-changed', estimateLineItemId: 'estimate-line-item-id', multiPageId: 'multi-page-id' },
      ] as AnnotationGroup[]);
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo').and.returnValue(null);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: ['estimate-line-item-id'] });
        done();
      });
    });

    it('should not return the takeoff ids when annotation groups are saved and quantities or linked/unlinked status changed and the annotation groups do contain the current multiPageId', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        {
          id: 'group-id-changed',
          estimateLineItemId: 'estimate-line-item-id-2',
          multiPageId: 'current-multi-page-id',
        },
      ] as AnnotationGroup[]);
      const multiPageRunInfo = {
        isNew: true,
        multiPageId: 'current-multi-page-id',
      } as MultiPageRunInfo;
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo').and.returnValue(multiPageRunInfo);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: [] });
        done();
      });
    });

    it('should not return the takeoff ids when annotation groups are saved and quantities or linked/unlinked status changed if not estimateLineItemId on annotation groups', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([{ id: 'group-id-changed', estimateLineItemId: null }] as AnnotationGroup[]);
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: [] });
        done();
      });
    });

    it('should not return the takeoff ids when no changes on annotations groups', (done) => {
      const annotationQtyOrLinkChanged$ = of({
        changedAnnotationGroupIds: ['group-id-changed'],
      });
      const annotationGroups$ = of([
        { id: 'group-id', estimateLineItemId: 'estimate-line-item-id' },
      ] as AnnotationGroup[]);
      spyOnProperty(annotationsApi, 'annotationQtyOrLinkChanged$').and.returnValue(annotationQtyOrLinkChanged$);
      spyOnProperty(annotationsApi, 'annotationGroups$').and.returnValue(annotationGroups$);

      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.takeoffQtyOrLinkChanged$.subscribe((result) => {
        expect(result).toEqual({ takeoffIds: [] });
        done();
      });
    });
  });

  describe('toggleAddImageNoProjectPopup', () => {
    it('should dispatch action to toggle show add image without connect popup', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAddImageNoProjectPopup(true);
      expect(dispatchSpy).toHaveBeenCalledWith(toggleAddImageNoProjectPopup(true));
    });
  });

  describe('selectAnnotationsByTakeoffIds', () => {
    it('should dispatch action to select annotations by takeoff ids', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.selectAnnotationsByTakeoffIds(['1', '2']);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(
        selectAnnotationsByTakeoffIds({ takeoffIds: ['1', '2'], isExternal: false })
      );
    });
  });

  describe('selectAnnotationsByGroupIds', () => {
    it('should dispatch action to select annotations by group ids', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.selectAnnotationsByGroupIds(['1', '2']);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(
        selectAnnotationsByGroupIds({ groupIds: ['1', '2'], isExternal: false })
      );
    });
  });

  describe('drawSearchResults', () => {
    it('should dispatch action to draw search results', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const resultsToDraw = { searchId: 'testSearchId' } as ResultsToDraw;

      subject.drawSearchResults(resultsToDraw);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(drawSearchResults({ resultsToDraw }));
    });
  });

  describe('getExistingCounts', () => {
    it('should dispatch action to get existing counts and return the result', async () => {
      const store = TestBed.inject(Store);
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject.asObservable();
      const expectedResult = { counts: [{ centerX: 5 }] } as { counts: Count[] };
      const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];
      spyOn(store, 'dispatch')
        .withArgs(getExistingCounts({ countableAnnotations }))
        .and.callFake(() => {
          actionsSubject.next(getExistingCountsResults(expectedResult));
        });
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      const result = await subject.getExistingCounts(countableAnnotations);

      expect(result).toEqual(expectedResult.counts);
    });
  });

  describe('activateAutoRenameDrawingTool', () => {
    it('should dispatch action to activate the auto rename drawing tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.activateAutoRenameDrawingTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(activateAutoRenameDrawingTool());
    });
  });

  describe('activateAutoCountTool', () => {
    it('should dispatch action to activate the autocount tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const secondarySearchArea = { searchId: 'testSearchAreaId' } as SecondarySearchArea;

      subject.activateAutoCountTool(secondarySearchArea);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(activateAutoCountTool({ secondarySearchArea }));
    });
  });

  describe('activateAutoCountMissedSymbolsTool', () => {
    it('should dispatch action to activate the autocount missed symbol tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.activateAutoCountMissedSymbolsTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(activateAutoCountMissedSymbolsTool());
    });
  });

  describe('copy', () => {
    it('should dispatch action to copy', () => {
      const store = TestBed.inject(Store);
      const copySpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.copy();
      expect(copySpy).toHaveBeenCalledOnceWith(copy());
    });
  });

  describe('paste', () => {
    it('should dispatch action to paste', () => {
      const store = TestBed.inject(Store);
      const pasteSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.paste();
      expect(pasteSpy).toHaveBeenCalledOnceWith(paste());
    });
  });

  describe('undoInRun', () => {
    it('should dispatch action to undo in run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.undoInRun();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(undoInRun());
    });
  });

  describe('cancelRun', () => {
    [true, false].forEach((isExternal) => {
      it('should dispatch action to cancel run', () => {
        const store = TestBed.inject(Store);
        const dispatchSpy = spyOn(store, 'dispatch');
        const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

        subject.cancelRun(isExternal);
        expect(dispatchSpy).toHaveBeenCalledOnceWith(cancelRun({ isExternal }));
      });
    });
  });

  describe('resetActiveTool', () => {
    it('should dispatch action to reset active tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.resetActiveTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(resetActiveTool());
    });
  });

  describe('clearNextTakeoff', () => {
    it('should clear next takeoff', () => {
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.clearNextTakeoff();
      expect(activeCanvasService.clearNextTakeoff).toHaveBeenCalled();
    });
  });

  describe('changeCanvasMode', () => {
    it('should dispatch action to change canvas mode', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.changeCanvasMode(MODES.select);
      expect(dispatchSpy).toHaveBeenCalledOnceWith(changeCanvasMode({ mode: MODES.select }));
    });
  });

  describe('setPendingCalibration', () => {
    it('should dispatch action to cancel run', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
      const calibration = { drawingId: 'drawingId' } as PendingCalibration;

      subject.setPendingCalibration({ drawingId: 'drawingId' });
      expect(dispatchSpy).toHaveBeenCalledOnceWith(setPendingCalibration({ calibration }));
    });
  });

  describe('openLayerSelector', () => {
    it('should dispatch action to open layer selector', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.openLayerSelector();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(openLayerSelector());
    });
  });

  describe('openStyleSelector', () => {
    it('should dispatch action to open style selector', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.openStyleSelector();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(openStyleSelector());
    });
  });

  describe('activateAddToRunTool', () => {
    it('should dispatch action to activate add to run tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.activateAddToRunTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(activateAddToRunTool());
    });
  });

  describe('uncountAnnotation', () => {
    it('should dispatch action to uncount annotation', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.uncountAnnotation();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(uncountAnnotation());
    });
  });

  describe('disconnect', () => {
    it('should dispatch action to disconnect', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.disconnect();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(disconnect());
    });
  });

  describe('togglePolarOverride', () => {
    it('should dispatch action to toggle polar override', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.togglePolarOverride();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(togglePolarOverride());
    });
  });

  describe('toggleAddersAndElevations', () => {
    it('should dispatch action to toggle adders and elevations', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleAddersAndElevations();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(toggleAddersAndElevations());
    });
  });
});
