import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { AnnotationLayerComponent } from '@hcworkspace/shared/layers/feature';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AnnotationAdderElevationComponent } from '../annotation-adder-elevation/annotation-adder-elevation.component';
import { AnnotationColorComponent } from '../annotation-color/annotation-color.component';
import { AnnotationDetailsComponent } from '../annotation-details/annotation-details.component';
import { AnnotationPointTextComponent } from '../annotation-point-text/annotation-point-text.component';
import { AnnotationStyleInputsComponent } from '../annotation-style-inputs/annotation-style-inputs.component';
import { AnnotationStyleComponent } from '../annotation-style/annotation-style.component';
import { AnnotationPropertiesComponent } from './annotation-properties.component';

describe('AnnotationPropertiesComponent', () => {
  let component: AnnotationPropertiesComponent;
  let fixture: ComponentFixture<AnnotationPropertiesComponent>;
  let annotationsFacade: AnnotationsFacade;

  const { GROUP_TYPE } = AnnotationsConstants;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.annotationGroupType$ = EMPTY;
    annotationsFacade.isAnnotationDetailsPanelPinned$ = of(true);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AnnotationPropertiesComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(AnnotationStyleComponent),
        MockComponent(AnnotationColorComponent),
        MockComponent(AnnotationPointTextComponent),
        MockComponent(AnnotationLayerComponent),
        MockComponent(AnnotationDetailsComponent),
        MockComponent(AnnotationAdderElevationComponent),
        MockComponent(AnnotationStyleInputsComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('onPanelClosed()', () => {
    beforeEach(() => {
      createComponent();
    });

    it('onPanelClosed() should emit annotationPropertiesCancelled', () => {
      const annotationPropertiesCancelledSpy = spyOn(component.annotationPropertiesCancelled, 'emit');
      component.onPanelClosed();
      fixture.detectChanges();
      expect(annotationPropertiesCancelledSpy).toHaveBeenCalled();
    });
  });

  describe('canApplyFillColor$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: true },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: true },
      { groupType: GROUP_TYPE.areaAnnotation, expected: true },
      { groupType: GROUP_TYPE.connectedPolygon, expected: true },
      { groupType: GROUP_TYPE.rectangle, expected: true },
      { groupType: GROUP_TYPE.circle, expected: true },
      { groupType: GROUP_TYPE.pointGroup, expected: true },
      { groupType: GROUP_TYPE.searchResults, expected: true },
      { groupType: GROUP_TYPE.connectedLine, expected: true },
      { groupType: GROUP_TYPE.arrow, expected: true },
      { groupType: GROUP_TYPE.calibrationLine, expected: false },
      { groupType: GROUP_TYPE.polygonCircle, expected: false },
      { groupType: GROUP_TYPE.highlighter, expected: false },
      { groupType: GROUP_TYPE.highlighterLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.searchBox, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
      { groupType: GROUP_TYPE.legend, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: false },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: false },
      { groupType: GROUP_TYPE.drawReviewResult, expected: false },
      { groupType: GROUP_TYPE.dimensionLine, expected: false },
    ].forEach((testCase) => {
      it(`canApplyFillColor$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.canApplyFillColor$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('canApplyOutlineColor$', () => {
    [
      { groupType: GROUP_TYPE.circle, expected: true },
      { groupType: GROUP_TYPE.pointGroup, expected: true },
      { groupType: GROUP_TYPE.searchResults, expected: true },
      { groupType: GROUP_TYPE.connectedLine, expected: true },
      { groupType: GROUP_TYPE.arrow, expected: true },
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: false },
      { groupType: GROUP_TYPE.areaAnnotation, expected: false },
      { groupType: GROUP_TYPE.connectedPolygon, expected: false },
      { groupType: GROUP_TYPE.rectangle, expected: false },
      { groupType: GROUP_TYPE.calibrationLine, expected: false },
      { groupType: GROUP_TYPE.polygonCircle, expected: false },
      { groupType: GROUP_TYPE.highlighter, expected: false },
      { groupType: GROUP_TYPE.highlighterLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.searchBox, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
      { groupType: GROUP_TYPE.legend, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: false },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: false },
      { groupType: GROUP_TYPE.drawReviewResult, expected: false },
      { groupType: GROUP_TYPE.dimensionLine, expected: false },
    ].forEach((testCase) => {
      it(`canApplyOutlineColor$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.canApplyOutlineColor$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('canApplyLineColor$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: true },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: true },
      { groupType: GROUP_TYPE.areaAnnotation, expected: true },
      { groupType: GROUP_TYPE.connectedPolygon, expected: true },
      { groupType: GROUP_TYPE.rectangle, expected: true },
      { groupType: GROUP_TYPE.connectedLine, expected: true },
      { groupType: GROUP_TYPE.arrow, expected: true },
      { groupType: GROUP_TYPE.dimensionLine, expected: true },
      { groupType: GROUP_TYPE.circle, expected: false },
      { groupType: GROUP_TYPE.pointGroup, expected: false },
      { groupType: GROUP_TYPE.calibrationLine, expected: false },
      { groupType: GROUP_TYPE.polygonCircle, expected: false },
      { groupType: GROUP_TYPE.highlighter, expected: false },
      { groupType: GROUP_TYPE.highlighterLine, expected: false },
      { groupType: GROUP_TYPE.linkedView, expected: false },
      { groupType: GROUP_TYPE.searchBox, expected: false },
      { groupType: GROUP_TYPE.stickyNote, expected: false },
      { groupType: GROUP_TYPE.legend, expected: false },
      { groupType: GROUP_TYPE.searchResults, expected: false },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: false },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: false },
      { groupType: GROUP_TYPE.drawReviewResult, expected: false },
    ].forEach((testCase) => {
      it(`canApplyLineColor$ should be ${testCase.expected} for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.canApplyLineColor$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('getLineLabel$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.areaAnnotation, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.connectedPolygon, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.rectangle, expected: 'en.sharedAnnotations.sidebar.outline-label' },
      { groupType: GROUP_TYPE.connectedLine, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.arrow, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.dimensionLine, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.circle, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.pointGroup, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.calibrationLine, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.polygonCircle, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.highlighter, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.highlighterLine, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.linkedView, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.searchBox, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.stickyNote, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.legend, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.searchResults, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: 'en.sharedAnnotations.sidebar.line-label' },
      { groupType: GROUP_TYPE.drawReviewResult, expected: 'en.sharedAnnotations.sidebar.line-label' },
    ].forEach((testCase) => {
      it(`getLineLabel$ should be '${testCase.expected}' for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.getLineLabel$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });

    describe('changePinState()', () => {
      beforeEach(() => {
        createComponent();
      });
      [false, true].forEach((pinStateValue) =>
        it('changePinState() should call facade pin method', () => {
          component.pinState = pinStateValue;
          component.changePinState();

          expect(annotationsFacade.pinAnnotationDetailsPanel).toHaveBeenCalled();
          expect(annotationsFacade.pinAnnotationDetailsPanel).toHaveBeenCalledWith(!pinStateValue);
        })
      );
    });

    describe('assetPath()', () => {
      beforeEach(() => {
        createComponent();
      });
        it('assetPath() should return correct url', () => {
          const fileName = 'fileName';
          const assetPath = component.assetPath(fileName);

          expect(assetPath).toBe(`/assets/estimation/images/${fileName}`);
        }
      );
    });
  });
});
