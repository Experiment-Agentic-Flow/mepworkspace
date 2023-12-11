import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade, AnnotationsState } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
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
    });

    stateService = MockService(StateService);
    stateService.selectedDrawing$ = of({ scale: { drawingUoM: { abbreviation: 'ft' } } } as Drawing);
    stateService.showFlyoutForCurrentRun$ = of(true);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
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
        expect(component.totalSegments).toEqual(0);
      });
    });

    describe('defined annotationsFacade.currentAnnotation$', () => {
      beforeEach(() => {
        annotationsFacade.currentAnnotation$ = of({} as AnnotationsState['currentAnnotation']);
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
        });

        createComponent();

        expect(component.countedCount).toEqual(5);
        expect(component.countedLength).toEqual(45.68);
        expect(component.countedSegments).toEqual(6);
        expect(component.totalCount).toEqual(10);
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

  describe('setCanDisplayFlyoutForCurrentRunGroupType()', () => {
    [
      { groupType: AnnotationGroupType.lengthTakeoff, expected: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: true },

      { groupType: AnnotationGroupType.rectangularWorkspace, expected: false },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: false },
      { groupType: AnnotationGroupType.areaTakeoff, expected: false },
      { groupType: AnnotationGroupType.rectangle, expected: false },
      { groupType: AnnotationGroupType.polygon, expected: false },
      { groupType: AnnotationGroupType.arrow, expected: false },
      { groupType: AnnotationGroupType.dimension, expected: false },
      { groupType: AnnotationGroupType.circle, expected: false },
      { groupType: AnnotationGroupType.freehandHighlighter, expected: false },
      { groupType: AnnotationGroupType.lineHighlighter, expected: false },
      { groupType: AnnotationGroupType.linkedView, expected: false },
      { groupType: AnnotationGroupType.note, expected: false },
    ].forEach((testCase) => {
      it(`should return ${testCase.expected} for annotations with groupType='${testCase.groupType}'`, () => {
        annotationsFacade.currentAnnotation$ = of({
          annotations: [{ groupType: testCase.groupType }],
        } as AnnotationsState['currentAnnotation']);

        createComponent();

        expect(component.canDisplayFlyoutForCurrentRunGroupType).toEqual(testCase.expected);
      });
    });
  });
});
