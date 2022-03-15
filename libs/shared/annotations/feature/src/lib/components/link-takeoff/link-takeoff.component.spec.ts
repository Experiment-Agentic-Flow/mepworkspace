import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { ActiveCanvasService, CanvasManager, NextTakeoff } from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { LinkTakeoffComponent } from './link-takeoff.component';
const GROUP_TYPE = AnnotationsConstants.GROUP_TYPE;

describe('LinkTakeoffComponent', () => {
  let component: LinkTakeoffComponent;
  let fixture: ComponentFixture<LinkTakeoffComponent>;

  let activeCanvasService: ActiveCanvasService;
  let annotationsFacade: AnnotationsFacade;
  let canvasManager: CanvasManager;
  let toolsProvider: ToolsProvider;

  beforeEach(async () => {
    activeCanvasService = MockService(ActiveCanvasService);
    activeCanvasService.nextTakeoff$ = new BehaviorSubject<NextTakeoff>(null);
    spyOnAllFunctions(activeCanvasService);

    annotationsFacade = MockService(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = new BehaviorSubject<AnnotationGroup>(null);
    spyOnAllFunctions(annotationsFacade);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    toolsProvider = MockService(ToolsProvider);
    spyOnAllFunctions(toolsProvider);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: ToolsProvider, useValue: toolsProvider },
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
    expect(component.nextTakeoff$).toBe(activeCanvasService.nextTakeoff$);
  });

  describe('isUnlinkedTakeoffSelected$', () => {
    let nextTakeoff: NextTakeoff;
    beforeEach(() => {
      nextTakeoff = {
        takeoffId: 'test-takeoffId',
        toolName: GROUP_TYPE.connectedLine,
        isLinkToEstimatingStep: true,
      };
      spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
    });

    it('should emit false if no group is selected', (done) => {
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(null);
      component.isUnlinkedTakeoffSelected$.pipe(take(1)).subscribe((isUnlinkedTakeoffSelected) => {
        expect(isUnlinkedTakeoffSelected).toBe(false);
        done();
      });
    });

    it('should emit false if selected group is already linked', (done) => {
      (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
        estimateLineItemId: 'test-takeoff-id',
        annotations: [
          {
            groupType: GROUP_TYPE.connectedLine,
          },
        ],
      } as AnnotationGroup);
      component.isUnlinkedTakeoffSelected$.pipe(take(1)).subscribe((isUnlinkedTakeoffSelected) => {
        expect(isUnlinkedTakeoffSelected).toBe(false);
        done();
      });
    });

    describe('if selected group is unlinked', () => {
      it('should emit false if selected group is different type than next takeoff', (done) => {
        nextTakeoff.toolName = GROUP_TYPE.pointGroup;
        (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
          estimateLineItemId: null,
          annotations: [
            {
              groupType: GROUP_TYPE.connectedLine,
            },
          ],
        } as AnnotationGroup);
        component.isUnlinkedTakeoffSelected$.pipe(take(1)).subscribe((isUnlinkedTakeoffSelected) => {
          expect(isUnlinkedTakeoffSelected).toBe(false);
          done();
        });
      });

      it('should emit true if selected group is "connectedLine" and next takeoff is "Length"', (done) => {
        nextTakeoff.toolName = GROUP_TYPE.connectedLine;
        (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
          estimateLineItemId: null,
          annotations: [
            {
              groupType: GROUP_TYPE.connectedLine,
            },
          ],
        } as AnnotationGroup);
        component.isUnlinkedTakeoffSelected$.pipe(take(1)).subscribe((isUnlinkedTakeoffSelected) => {
          expect(isUnlinkedTakeoffSelected).toBe(true);
          done();
        });
      });

      it('should emit true if selected group is "pointGroup" and next takeoff is "Count"', (done) => {
        nextTakeoff.toolName = GROUP_TYPE.pointGroup;
        (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
          estimateLineItemId: null,
          annotations: [
            {
              groupType: GROUP_TYPE.pointGroup,
            },
          ],
        } as AnnotationGroup);
        component.isUnlinkedTakeoffSelected$.pipe(take(1)).subscribe((isUnlinkedTakeoffSelected) => {
          expect(isUnlinkedTakeoffSelected).toBe(true);
          done();
        });
      });

      it('should emit true if selected group is "searchResults" and next takeoff is "Count"', (done) => {
        nextTakeoff.toolName = GROUP_TYPE.pointGroup;
        (annotationsFacade.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next({
          estimateLineItemId: null,
          annotations: [
            {
              groupType: GROUP_TYPE.searchResults,
            },
          ],
        } as AnnotationGroup);
        component.isUnlinkedTakeoffSelected$.pipe(take(1)).subscribe((isUnlinkedTakeoffSelected) => {
          expect(isUnlinkedTakeoffSelected).toBe(true);
          done();
        });
      });
    });
  });

  describe('cancel()', () => {
    it('should cancel canvas run if is not isLinkToEstimatingStep', () => {
      activeCanvasService.nextTakeoff$ = of({
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
        toolName: AnnotationsConstants.GROUP_TYPE.connectedLine,
      });
      component.cancel();
      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
    });

    [GROUP_TYPE.connectedLine, GROUP_TYPE.pointGroup].forEach((groupType) => {
      it(`should go to LinkExistingTakeoffAnnotation step for GROUP_TYPE= "${groupType}"`, () => {
        const nextTakeoff = {
          isLinkToEstimatingStep: true,
          takeoffId: 'test-takeoffId',
          toolName: groupType,
        };

        spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
        activeCanvasService.nextTakeoff$ = of(nextTakeoff);

        component.cancel();

        expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith({ ...nextTakeoff });
        expect(canvasManager.setTakeoffTool).toHaveBeenCalledWith(toolsProvider.connectedLine, nextTakeoff.takeoffId);
        expect(canvasManager.cancelRun).not.toHaveBeenCalled();
      });
    });

    it(`should throw exception if the tool is not ${GROUP_TYPE.connectedLine} or ${GROUP_TYPE.pointGroup}`, () => {
      const nextTakeoff = {
        isLinkToEstimatingStep: true,
        takeoffId: 'test-takeoffId',
        toolName: AnnotationsConstants.GROUP_TYPE.arrow,
      };

      spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
      activeCanvasService.nextTakeoff$ = of(nextTakeoff);

      expect(() => component.cancel()).toThrow();
    });
  });

  describe('goToLinkToEstimatingStep()', () => {
    it('should go to LinkToEstimating step', () => {
      const nextTakeoff = {
        isLinkToEstimatingStep: false,
        takeoffId: 'test-takeoffId',
        toolName: AnnotationsConstants.GROUP_TYPE.connectedLine,
      };

      spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue(nextTakeoff);
      activeCanvasService.nextTakeoff$ = of(nextTakeoff);

      component.goToLinkToEstimatingStep();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(true);
      expect(activeCanvasService.setNextTakeoff).toHaveBeenCalledWith({ ...nextTakeoff, isLinkToEstimatingStep: true });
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
      spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.returnValue({ takeoffId: 'next-takeoffId' });
    });

    it('should update takeoffId on group and its annotations', () => {
      component.linkSelectedAnnotationGroup();

      expect(annotationsFacade.updateAnnotationGroup).toHaveBeenCalled();
      const group = (annotationsFacade.updateAnnotationGroup as jasmine.Spy).calls.mostRecent()
        .args[0] as AnnotationGroup;
      expect(group).toEqual({
        id: 'group-id',
        estimateLineItemId: 'next-takeoffId',
        annotations: [
          {
            id: 'id0',
            takeoffId: 'next-takeoffId',
          },
          {
            id: 'id1',
            takeoffId: 'next-takeoffId',
          },
        ],
      } as AnnotationGroup);

      // it should not modify selected group because that would be mutating state
      expect(group).not.toEqual(selectedAnnotationGroup);
    });

    it('should clear selection before updating the group', () => {
      component.linkSelectedAnnotationGroup();

      expect(canvasManager.clearSelection).toHaveBeenCalledBefore(
        annotationsFacade.updateAnnotationGroup as jasmine.Spy
      );
    });
  });
});
