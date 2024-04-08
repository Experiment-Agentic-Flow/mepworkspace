import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { NextTakeoff, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { LinkTakeoffComponent } from './link-takeoff.component';

describe('LinkTakeoffComponent', () => {
  let component: LinkTakeoffComponent;
  let fixture: ComponentFixture<LinkTakeoffComponent>;

  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationsFacade: AnnotationsFacade;
  let canvasManager: CanvasManager;
  let graphicalTakeoffApi: SharedGraphicalTakeoffApi;

  beforeEach(async () => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    annotationsFacade = MockService(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = new BehaviorSubject<AnnotationGroup>(null);
    spyOnAllFunctions(annotationsFacade);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    const nextTakeoff$ = of(undefined);
    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get nextTakeoff() {
        return undefined;
      },
      get nextTakeoff$() {
        return nextTakeoff$;
      },
      setNextTakeoff: jasmine.createSpy('setNextTakeoff'),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [LinkTakeoffComponent],
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: SharedGraphicalTakeoffApi, useValue: graphicalTakeoffApi },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LinkTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('nextTakeoff$ should be activeCanvasService.nextTakeoff$', () => {
    // must be defined for use in template
    expect(component.nextTakeoff$).toBe(graphicalTakeoffApi.nextTakeoff$);
  });

  describe('canLinkSelectedAnnotationGroup$', () => {
    let nextTakeoff: NextTakeoff;
    const validToolName = AnnotationGroupType.lengthTakeoff;
    beforeEach(() => {
      nextTakeoff = {
        takeoffId: 'test-takeoffId',
        isLinkToEstimatingStep: true,
        command: { tool: { name: validToolName } },
      } as NextTakeoff;
      spyOnProperty(graphicalTakeoffApi, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);

      (annotationObjectInfo.canBeLinkedWithEstimating as jasmine.Spy).and.callFake((obj, toolName) => {
        return obj?.id === 'valid-annotation-id' && toolName === validToolName;
      });
    });

    it('should emit true if selected annotation can be linked with estimating', (done) => {
      const annotation = { id: 'valid-annotation-id' } as Annotation;
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
        annotations: [annotation],
      } as AnnotationGroup);

      component.canLinkSelectedAnnotationGroup$.pipe(take(1)).subscribe((canLink) => {
        expect(canLink).toBe(true);
        done();
      });
    });

    it('should emit false if selected annotation CANNOT be linked with estimating', (done) => {
      const annotation = { id: 'not-valid-annotation-id' } as Annotation;
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
        annotations: [annotation],
      } as AnnotationGroup);

      component.canLinkSelectedAnnotationGroup$.pipe(take(1)).subscribe((canLink) => {
        expect(canLink).toBe(false);
        done();
      });
    });

    it('could emit false if no annotation is selected', (done) => {
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(null);

      component.canLinkSelectedAnnotationGroup$.pipe(take(1)).subscribe((canLink) => {
        expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(undefined, validToolName);
        expect(canLink).toBe(false);
        done();
      });
    });

    it('could emit false if next takeoff is not in progress', (done) => {
      nextTakeoff = null;
      const annotation = { id: 'not-valid-annotation-id' } as Annotation;
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
        annotations: [annotation],
      } as AnnotationGroup);

      component.canLinkSelectedAnnotationGroup$.pipe(take(1)).subscribe((canLink) => {
        expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(annotation, validToolName);
        expect(canLink).toBe(false);
        done();
      });
    });

    it('should emit false if there is an error', (done) => {
      const annotation = { id: 'valid-annotation-id' } as Annotation;
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
        annotations: [annotation],
      } as AnnotationGroup);
      (annotationObjectInfo.canBeLinkedWithEstimating as jasmine.Spy).and.callFake(() => {
        throw Error('💣');
      });

      component.canLinkSelectedAnnotationGroup$.pipe(take(1)).subscribe((canLink) => {
        expect(canLink).toBe(false);
        done();
      });
    });
  });

  describe('cancel()', () => {
    it('should cancel canvas run if is not in linking step', () => {
      const nextTakeoff = {
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
      } as NextTakeoff;
      spyOnProperty(graphicalTakeoffApi, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);

      component.cancel();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
      expect(canvasManager.cancelLinkToEstimatingStep).not.toHaveBeenCalled();
    });

    it('should cancel a linking to estimating step without cancelling the run', () => {
      const nextTakeoff = {
        isLinkToEstimatingStep: true,
        takeoffId: 'test-takeoffId',
      } as NextTakeoff;
      spyOnProperty(graphicalTakeoffApi, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
      spyOnProperty(graphicalTakeoffApi, 'nextTakeoff$', 'get').and.returnValue(of(nextTakeoff));

      component.cancel();

      expect(canvasManager.cancelLinkToEstimatingStep).toHaveBeenCalled();
      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('goToLinkToEstimatingStep()', () => {
    it('should go to LinkToEstimating step', () => {
      const nextTakeoff = {
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
      } as NextTakeoff;

      spyOnProperty(graphicalTakeoffApi, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
      spyOnProperty(graphicalTakeoffApi, 'nextTakeoff$', 'get').and.returnValue(of(nextTakeoff));

      component.goToLinkToEstimatingStep();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
      expect(graphicalTakeoffApi.setNextTakeoff).toHaveBeenCalledWith({ ...nextTakeoff, isLinkToEstimatingStep: true });
    });
  });

  describe('linkSelectedAnnotationGroup', () => {
    let selectedAnnotationGroup: AnnotationGroup;
    beforeEach(() => {
      selectedAnnotationGroup = {
        id: 'group-id',
        estimateLineItemId: null,
        annotations: [
          {
            id: 'id0',
            takeoffId: null,
          },
          {
            id: 'id1',
            takeoffId: null,
          },
        ],
      } as AnnotationGroup;
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(selectedAnnotationGroup);
      spyOnProperty(graphicalTakeoffApi, 'nextTakeoff', 'get').and.returnValue({
        takeoffId: 'next-takeoffId',
      } as NextTakeoff);
    });

    it('should link selected annotation group with next takeoff by id', () => {
      component.linkSelectedAnnotationGroup();

      expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
    });

    it('should clear selection before updating the group', () => {
      component.linkSelectedAnnotationGroup();

      expect(canvasManager.clearSelection).toHaveBeenCalledBefore(annotationsFacade.linkAnnotationGroup as jasmine.Spy);
    });
  });
});
