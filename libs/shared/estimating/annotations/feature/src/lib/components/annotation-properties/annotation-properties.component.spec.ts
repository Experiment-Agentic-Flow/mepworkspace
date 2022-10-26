import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { AnnotationLayerComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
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
      imports: [TranslocoTestingModule, AngularSvgIconModule, HttpClientTestingModule],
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
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('isAnnotationPropertiesOpen', () => {
    [
      null,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.legend }] } as AnnotationGroup,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.linkedView }] } as AnnotationGroup,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine }] } as AnnotationGroup,
    ].forEach((annotationGroup) =>
      it(`isAnnotationPropertiesOpen returns selected annotation value when pin is false`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of(annotationGroup);
        annotationsFacade.isAnnotationDetailsPanelPinned$ = of(false);
        annotationsFacade.isAnnotationDetailsPanelOpen$ = of(false);

        createComponent();
        component.ngOnInit();

        const emits = [];
        component.isOpen$.subscribe((value) => {
          emits.push(value);
          done();
        });
        expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalledTimes(1);
        expect(emits.length).toEqual(1);
        expect(emits[0]).toBe(
          annotationGroup &&
            annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.legend &&
            annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.linkedView
        );
      })
    );

    it(`isAnnotationPropertiesOpen returns false when pin is true and panel is closed`, (done) => {
      const annotationGroup = {
        annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine }],
      } as AnnotationGroup;
      annotationsFacade.selectedAnnotationGroup$ = of(annotationGroup);
      annotationsFacade.isAnnotationDetailsPanelPinned$ = of(true);
      annotationsFacade.isAnnotationDetailsPanelOpen$ = of(false);

      createComponent();
      component.ngOnInit();

      const emits = [];
      component.isOpen$.subscribe((value) => {
        emits.push(value);
        done();
      });
      expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalledTimes(0);
      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(false);
    });

    it(`isAnnotationPropertiesOpen returns false when pin is true and panel is closed`, (done) => {
      const annotationGroup = {
        annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine }],
      } as AnnotationGroup;
      annotationsFacade.selectedAnnotationGroup$ = of(annotationGroup);
      annotationsFacade.isAnnotationDetailsPanelPinned$ = of(true);
      annotationsFacade.isAnnotationDetailsPanelOpen$ = of(false);

      createComponent();
      component.ngOnInit();

      const emits = [];
      component.isOpen$.subscribe((value) => {
        emits.push(value);
        done();
      });
      expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalledTimes(0);
      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(false);
    });

    it(`isAnnotationPropertiesOpen returns true and doesn't display any panel message to user when pin is true, panel is open, and selection is valid`, (done) => {
      const annotationGroup = {
        annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.dimensionLine }],
      } as AnnotationGroup;
      annotationsFacade.selectedAnnotationGroup$ = of(annotationGroup);
      annotationsFacade.isAnnotationDetailsPanelPinned$ = of(true);
      annotationsFacade.isAnnotationDetailsPanelOpen$ = of(true);

      createComponent();
      component.ngOnInit();

      const emits = [];
      component.isOpen$.subscribe((value) => {
        emits.push(value);
        done();
      });
      expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalledTimes(0);
      expect(component.showNoSelectedAnnotationMessage).toBe(false);
      expect(emits.length).toEqual(1);
      expect(emits[0]).toBe(true);
    });

    [
      null,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.legend }] } as AnnotationGroup,
      { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.linkedView }] } as AnnotationGroup,
    ].forEach((annotationGroup) =>
      it(`isAnnotationPropertiesOpen returns true and displays a panel message to user when pin is true, panel is open, and selection is invalid`, (done) => {
        annotationsFacade.selectedAnnotationGroup$ = of(annotationGroup);
        annotationsFacade.isAnnotationDetailsPanelPinned$ = of(true);
        annotationsFacade.isAnnotationDetailsPanelOpen$ = of(true);

        createComponent();
        component.ngOnInit();

        const emits = [];
        component.isOpen$.subscribe((value) => {
          emits.push(value);
          done();
        });
        expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalledTimes(0);
        expect(component.showNoSelectedAnnotationMessage).toBe(true);
        expect(emits.length).toEqual(1);
        expect(emits[0]).toBe(true);
      })
    );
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
      { groupType: GROUP_TYPE.highlighter, expected: true },
      { groupType: GROUP_TYPE.highlighterLine, expected: true },
      { groupType: GROUP_TYPE.circle, expected: false },
      { groupType: GROUP_TYPE.pointGroup, expected: false },
      { groupType: GROUP_TYPE.calibrationLine, expected: false },
      { groupType: GROUP_TYPE.polygonCircle, expected: false },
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
      { groupType: GROUP_TYPE.highlighter, expected: 'en.sharedAnnotations.sidebar.highlighter-label' },
      { groupType: GROUP_TYPE.highlighterLine, expected: 'en.sharedAnnotations.sidebar.highlighter-label' },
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

    describe('pinIconSrc', () => {
      it('should be the correct url', () => {
        createComponent();
        expect(component.pinIconSrc).toBe(`/assets/estimation/images/pin.svg`);
      });
    });

    describe('annotationIconSrc', () => {
      it('should be the correct url', () => {
        createComponent();
        expect(component.annotationIconSrc).toBe(`/assets/estimation/images/annotation-graphical.svg`);
      });
    });
  });

  describe('getWidthLabel$', () => {
    [
      { groupType: GROUP_TYPE.rectangleWorkspace, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.polygonWorkspace, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.areaAnnotation, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.connectedPolygon, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.rectangle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.connectedLine, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.arrow, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.dimensionLine, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.circle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.pointGroup, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.calibrationLine, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.polygonCircle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.highlighter, expected: 'en.stylesFeature.style.highlighterWidth' },
      { groupType: GROUP_TYPE.highlighterLine, expected: 'en.stylesFeature.style.highlighterWidth' },
      { groupType: GROUP_TYPE.linkedView, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.searchBox, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.stickyNote, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.legend, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.searchResults, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.polygonWorkspaceCircle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.secondarySearchAreaRectangle, expected: 'en.stylesFeature.style.strokeWidth' },
      { groupType: GROUP_TYPE.drawReviewResult, expected: 'en.stylesFeature.style.strokeWidth' },
    ].forEach((testCase) => {
      it(`getWidthLabel$ should be '${testCase.expected}' for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.getWidthLabel$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });
});
