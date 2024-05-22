import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import {
  selectAnnotationsByGroupIds,
  selectAnnotationsByTakeoffIds,
  toggleAddImageNoProjectPopup,
  toggleRenameCurrentDrawingForm,
  drawSearchResults,
  getExistingCounts,
  activateAutoRenameDrawingTool,
  activateAutoCountTool,
  resetActiveTool,
  getExistingCountsResults,
} from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffFacade } from './shared-graphical-takeoff.facade';
import { Count, ResultsToDraw, SecondarySearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import test from 'node:test';
import { CountTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, Subject } from 'rxjs';
import { hot } from 'jasmine-marbles';
import { Actions } from '@ngrx/effects';

describe('SharedGraphicalTakeoffFacade', () => {
  let facade: SharedGraphicalTakeoffFacade;
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [SharedGraphicalTakeoffFacade, provideMockStore(), provideMockActions(() => actions$)],
    });
  });

  it('should exist', async () => {
    facade = TestBed.inject(SharedGraphicalTakeoffFacade);
    expect(facade).toBeDefined();
  });

  describe('toggleRenameCurrentDrawingForm', () => {
    it('should dispatch action to toggle rename current drawing form', () => {
      const storeStub = TestBed.inject(Store);
      const dispatchSpy = spyOn(storeStub, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.toggleRenameCurrentDrawingForm(true);
      expect(dispatchSpy).toHaveBeenCalledWith(toggleRenameCurrentDrawingForm(true));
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
  //   it('should dispatch action to get existing counts and return the result', fakeAsync(() => {
  //     const store = TestBed.inject(Store);
  //     const dispatchSpy = spyOn(store, 'dispatch');
  //     const subject = TestBed.inject(SharedGraphicalTakeoffFacade);
  //     const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];
  //     const expectedResult = { counts: [{ centerX: 5 }] } as { counts: Count[] };

  //     const result = subject.getExistingCounts(countableAnnotations).then((result) => result);

  //     tick();

  //     expect(result).toEqual(Promise.resolve(expectedResult.counts));
  //     expect(dispatchSpy).toHaveBeenCalledOnceWith(getExistingCounts({ countableAnnotations }));
  //     //expect(dispatchSpy).toHaveBeenCalledOnceWith(getExistingCountsResults({ counts: expectedResult.counts }));
  //   }));
  // });

  describe('getExistingCounts', () => {
    it('should dispatch action to get existing counts and return the result', async () => {
      const store = TestBed.inject(Store);
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject.asObservable();
      const expectedResult = { counts: [{ centerX: 5 }] } as { counts: Count[] };
      const countableAnnotations = [{ id: '1' }] as CountTakeoffAnnotation[];
      spyOn(store, 'dispatch').withArgs(getExistingCounts({countableAnnotations})).and.callFake(() => {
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

  describe('resetActiveTool', () => {
    it('should dispatch action to reset active tool', () => {
      const store = TestBed.inject(Store);
      const dispatchSpy = spyOn(store, 'dispatch');
      const subject = TestBed.inject(SharedGraphicalTakeoffFacade);

      subject.resetActiveTool();
      expect(dispatchSpy).toHaveBeenCalledOnceWith(resetActiveTool());
    });
  });
});
