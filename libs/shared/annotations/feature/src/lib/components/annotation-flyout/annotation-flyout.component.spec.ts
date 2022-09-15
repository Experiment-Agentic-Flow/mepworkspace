import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/annotations/util';
import { CANVAS_OBJECT_GROUP_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationFlyoutComponent } from './annotation-flyout.component';

describe('AnnotationFlyoutComponent', () => {
  let component: AnnotationFlyoutComponent;
  let fixture: ComponentFixture<AnnotationFlyoutComponent>;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.currentAnnotation$ = EMPTY;

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOn(annotationQuantityProcessor, 'getGroupQuantities').and.returnValue({
      totalCount: 0,
      countedCount: 0,
      totalSegments: 0,
      countedSegments: 0,
      totalLength: 0,
      countedLength: 0,
      totalArea: 0,
      adderCounts: [],
    });

    stateService = MockService(StateService);
    stateService.selectedDrawing$ = of({ scale: { drawingUoM: { abbreviation: 'ft' } } } as Drawing);
    stateService.showFlyoutForCurrentRun$ = of(true);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AnnotationFlyoutComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: StateService, useValue: stateService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationFlyoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('init', () => {
    it('should create', () => {
      createComponent();
      expect(component).toBeTruthy();
    });

    describe('not defined annotationsFacade.currentAnnotation$', () => {
      it('currentRunAnnotationGroup should be undefined', () => {
        createComponent();

        expect(component.currentRunAnnotationGroup).toBeFalsy();
      });

      it('should have default values for quantities', () => {
        createComponent();

        expect(component.countedCount).toEqual(0);
        expect(component.countedLength).toEqual(0);
        expect(component.countedSegments).toEqual(0);
        expect(component.totalCount).toEqual(0);
        expect(component.totalLength).toEqual(0);
        expect(component.totalSegments).toEqual(0);
      });
    });

    describe('defined annotationsFacade.currentAnnotation$', () => {
      beforeEach(() => {
        annotationsFacade.currentAnnotation$ = of({} as AnnotationGroup);
      });

      it('currentRunAnnotationGroup should be defined', () => {
        createComponent();

        expect(component.currentRunAnnotationGroup).toBeTruthy();
      });

      it('should update quantities', () => {
        (annotationQuantityProcessor.getGroupQuantities as jasmine.Spy).and.returnValue({
          totalCount: 10,
          countedCount: 5,
          totalSegments: 7,
          countedSegments: 6,
          totalLength: 22.35,
          countedLength: 45.68,
          totalArea: 0,
          adderCounts: [],
        });

        createComponent();

        expect(component.countedCount).toEqual(5);
        expect(component.countedLength).toEqual(45.68);
        expect(component.countedSegments).toEqual(6);
        expect(component.totalCount).toEqual(10);
        expect(component.totalLength).toEqual(22.35);
        expect(component.totalSegments).toEqual(7);
      });
    });

    it('should set "annotationLengthUom"', () => {
      stateService.selectedDrawing$ = of({ scale: { drawingUoM: { abbreviation: 'mm' } } } as Drawing);

      createComponent();

      expect(component.annotationLengthUom).toEqual('mm');
    });

    [true, false].forEach((showFlyoutForCurrentRun) => {
      it(`showFlyout should be ${showFlyoutForCurrentRun} when stateService.showFlyoutForCurrentRun$ = ${showFlyoutForCurrentRun}`, (done) => {
        stateService.showFlyoutForCurrentRun$ = of(showFlyoutForCurrentRun);

        createComponent();

        component.showFlyout$.subscribe((showFlyout) => {
          expect(showFlyout).toEqual(showFlyoutForCurrentRun);

          done();
        });
      });
    });
  });

  describe('canDisplay()', () => {
    [
      { groupType: CANVAS_OBJECT_GROUP_TYPE.connectedLine, expected: true },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.pointGroup, expected: true },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.polygonWorkspace, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.areaAnnotation, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.rectangle, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.connectedPolygon, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.arrowLine, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.dimensionLine, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.circle, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.calibrationLine, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.polygonCircle, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.highlighter, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.highlighterLine, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.linkedView, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.searchBox, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.stickyNote, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.legend, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.searchResults, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.polygonWorkspaceCircle, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.secondarySearchAreaRectangle, expected: false },
      { groupType: CANVAS_OBJECT_GROUP_TYPE.drawReviewResult, expected: false },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} for annotations with groupType='${testCase.groupType}'`, () => {
        annotationsFacade.currentAnnotation$ = of({
          annotations: [{ groupType: testCase.groupType }],
        } as AnnotationGroup);

        createComponent();

        expect(component.canDisplay()).toEqual(testCase.expected);
      });
    });
  });
});
