import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { SharedGraphicalTakeoffApi, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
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

    const takeoffInProgress$ = of(undefined);
    graphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffInProgress() {
        return signal(undefined);
      },
      get takeoffInProgress$() {
        return takeoffInProgress$;
      },
      startTakeoff: jest.fn().mockName('startTakeoff'),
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

  it('takeoffInProgress$ should be activeCanvasService.takeoffInProgress$', () => {
    // must be defined for use in template
    expect(component.takeoffInProgress$).toBe(graphicalTakeoffApi.takeoffInProgress$);
  });

  describe('canLinkSelectedAnnotationGroup$', () => {
    let takeoffInProgress: TakeoffInProgress;
    const validGroupType = AnnotationGroupType.lengthTakeoff;
    beforeEach(() => {
      takeoffInProgress = {
        takeoffId: 'test-takeoffId',
        isLinkToEstimatingStep: true,
        annotationGroupType: validGroupType,
      } as TakeoffInProgress;
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

      annotationObjectInfo.canBeLinkedWithEstimating = jest.fn().mockImplementation((obj, groupType) => {
        return obj?.id === 'valid-annotation-id' && groupType === validGroupType;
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
        expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(undefined, validGroupType);
        expect(canLink).toBe(false);
        done();
      });
    });

    it('could emit false if takeoff is not in progress', (done) => {
      takeoffInProgress = null;
      const annotation = { id: 'not-valid-annotation-id' } as Annotation;
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
        annotations: [annotation],
      } as AnnotationGroup);

      component.canLinkSelectedAnnotationGroup$.pipe(take(1)).subscribe((canLink) => {
        expect(annotationObjectInfo.canBeLinkedWithEstimating).toHaveBeenCalledWith(annotation, validGroupType);
        expect(canLink).toBe(false);
        done();
      });
    });

    it('should emit false if there is an error', (done) => {
      const annotation = { id: 'valid-annotation-id' } as Annotation;
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
        annotations: [annotation],
      } as AnnotationGroup);

      annotationObjectInfo.canBeLinkedWithEstimating = jest.fn().mockImplementation(() => {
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
      const takeoffInProgress = {
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
      } as TakeoffInProgress;
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));

      component.cancel();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
      expect(canvasManager.cancelLinkToEstimatingStep).not.toHaveBeenCalled();
    });

    it('should cancel a linking to estimating step without cancelling the run', () => {
      const takeoffInProgress = {
        isLinkToEstimatingStep: true,
        takeoffId: 'test-takeoffId',
      } as TakeoffInProgress;
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress$', 'get').mockReturnValue(of(takeoffInProgress));

      component.cancel();

      expect(canvasManager.cancelLinkToEstimatingStep).toHaveBeenCalled();
      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });
  });

  describe('goToLinkToEstimatingStep()', () => {
    it('should go to LinkToEstimating step', () => {
      const takeoffInProgress = {
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
      } as TakeoffInProgress;

      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress').mockImplementation(signal(takeoffInProgress));
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress$', 'get').mockReturnValue(of(takeoffInProgress));

      component.goToLinkToEstimatingStep();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
      expect(graphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
        ...takeoffInProgress,
        isLinkToEstimatingStep: true,
      });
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
      jest.spyOn(graphicalTakeoffApi, 'takeoffInProgress').mockImplementation(
        signal({
          takeoffId: 'next-takeoffId',
        } as TakeoffInProgress)
      );
    });

    it('should link selected annotation group with takeoff in progress', () => {
      component.linkSelectedAnnotationGroup();

      expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('group-id', 'next-takeoffId');
    });

    it('should clear selection before updating the group', () => {
      component.linkSelectedAnnotationGroup();

      const linkAnnotationGroupSpy = jest.spyOn(annotationsFacade, 'linkAnnotationGroup');

      expect(canvasManager.clearSelection).toHaveBeenCalledBefore(linkAnnotationGroupSpy);
    });
  });
});
