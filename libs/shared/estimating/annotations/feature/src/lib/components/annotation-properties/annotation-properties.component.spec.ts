import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationLayerComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { hot } from 'jasmine-marbles';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { AnnotationAdderElevationComponent } from '../annotation-adder-elevation/annotation-adder-elevation.component';
import { AnnotationColorComponent } from '../annotation-color/annotation-color.component';
import { AnnotationDetailsComponent } from '../annotation-details/annotation-details.component';
import { AnnotationStyleInputsComponent } from '../annotation-style-inputs/annotation-style-inputs.component';
import { AnnotationStyleComponent } from '../annotation-style/annotation-style.component';
import { AnnotationPropertiesComponent } from './annotation-properties.component';
import { StateService } from '../../application-services/state.service';

describe('AnnotationPropertiesComponent', () => {
  let component: AnnotationPropertiesComponent;
  let fixture: ComponentFixture<AnnotationPropertiesComponent>;
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;
  let annotationObjectInfo: AnnotationObjectInfo;


  beforeEach(async () => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    stateService = MockService(StateService);

    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroupType$: EMPTY,
      isAnnotationDetailsPanelPinned$: of(true),
      selectedAnnotationGroups$: of([]),
    });
    spyOnAllFunctions(annotationsFacade);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        AngularSvgIconModule.forRoot(), HttpClientTestingModule
      ],
      declarations: [
        AnnotationPropertiesComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(AnnotationStyleComponent),
        MockComponent(AnnotationColorComponent),
        MockComponent(AnnotationLayerComponent),
        MockComponent(AnnotationDetailsComponent),
        MockComponent(AnnotationAdderElevationComponent),
        MockComponent(AnnotationStyleInputsComponent),
      ],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: StateService, useValue: stateService },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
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

  describe('multipleGroupsSelected$', () => {
    it('should only return true if 2 or more annotation groups are selected', () => {
      annotationsFacade.selectedAnnotationGroups$ = hot('a--b-c---d', { a: [], b: [{}, {}], c: [{}], d: [{}, {}, {}] });

      createComponent();

      expect(component.multipleGroupsSelected$).toBeObservable(
        hot('a--b-c---d', { a: false, b: true, c: false, d: true })
      );
    });
  });

  describe('showSourceName$', () => {
    [true, false].forEach((isTakeoff) => {
      it(`should set showSourceName$ to ${isTakeoff} if user has the recommended products feature 
      flag and the annotation is of type takeoff is ${isTakeoff}`, (done) => {
        const stateService = TestBed.inject(StateService);
        stateService.featureRecommendedProducts$ = of(true);
        (annotationObjectInfo.isTakeoffType as any as jasmine.Spy).and.returnValue(isTakeoff);
        annotationsFacade.selectedAnnotationGroup$ = of({
          id: 'gid',
          annotations: [{}],
        } as AnnotationGroup);

        createComponent();

        component.showSourceName$.subscribe((allowed) => {
          expect(allowed).toEqual(isTakeoff);
          done();
        });
      });
    });

    [true, false].forEach((isFeatureFlagSet) => {
      it(`should set showSourceName$ to ${isFeatureFlagSet} if the annotation is of type takeoff and the recommended products feature 
        flag is ${isFeatureFlagSet}`, (done) => {
        const stateService = TestBed.inject(StateService);
        stateService.featureRecommendedProducts$ = of(isFeatureFlagSet);
        (annotationObjectInfo.isTakeoffType as any as jasmine.Spy).and.returnValue(true);
        annotationsFacade.selectedAnnotationGroup$ = of({
          id: 'gid',
          annotations: [{}],
        } as AnnotationGroup);

        createComponent();

        component.showSourceName$.subscribe((allowed) => {
          expect(allowed).toEqual(isFeatureFlagSet);
          done();
        });
      });
    });
  });


  describe('isAnnotationPropertiesOpen', () => {
    [
      null,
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
          annotationGroup && annotationGroup.annotations[0]?.groupType !== AnnotationsConstants.GROUP_TYPE.linkedView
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

    [null, { annotations: [{ groupType: AnnotationsConstants.GROUP_TYPE.linkedView }] } as AnnotationGroup].forEach(
      (annotationGroup) =>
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
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: true },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: true },
      { groupType: AnnotationGroupType.areaTakeoff, expected: true },
      { groupType: AnnotationGroupType.polygon, expected: true },
      { groupType: AnnotationGroupType.rectangle, expected: true },
      { groupType: AnnotationGroupType.circle, expected: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: true },
      { groupType: AnnotationGroupType.arrow, expected: true },
      { groupType: AnnotationGroupType.note, expected: true },

      { groupType: AnnotationGroupType.freehandHighlighter, expected: false },
      { groupType: AnnotationGroupType.lineHighlighter, expected: false },
      { groupType: AnnotationGroupType.linkedView, expected: false },
      { groupType: AnnotationGroupType.dimension, expected: false },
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
      { groupType: AnnotationGroupType.circle, expected: true },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: true },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: true },
      { groupType: AnnotationGroupType.arrow, expected: true },
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: true },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: true },
      { groupType: AnnotationGroupType.areaTakeoff, expected: true },
      { groupType: AnnotationGroupType.polygon, expected: true },
      { groupType: AnnotationGroupType.rectangle, expected: true },

      { groupType: AnnotationGroupType.freehandHighlighter, expected: false },
      { groupType: AnnotationGroupType.lineHighlighter, expected: false },
      { groupType: AnnotationGroupType.linkedView, expected: false },
      { groupType: AnnotationGroupType.note, expected: false },
      { groupType: AnnotationGroupType.dimension, expected: false },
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
      { groupType: AnnotationGroupType.lengthTakeoff, expected: true },
      { groupType: AnnotationGroupType.arrow, expected: true },
      { groupType: AnnotationGroupType.dimension, expected: true },
      { groupType: AnnotationGroupType.freehandHighlighter, expected: true },
      { groupType: AnnotationGroupType.lineHighlighter, expected: true },

      { groupType: AnnotationGroupType.rectangularWorkspace, expected: false },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: false },
      { groupType: AnnotationGroupType.areaTakeoff, expected: false },
      { groupType: AnnotationGroupType.polygon, expected: false },
      { groupType: AnnotationGroupType.rectangle, expected: false },
      { groupType: AnnotationGroupType.circle, expected: false },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: false },
      { groupType: AnnotationGroupType.linkedView, expected: false },
      { groupType: AnnotationGroupType.note, expected: false },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: false },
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
      { groupType: AnnotationGroupType.rectangularWorkspace, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.areaTakeoff, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.polygon, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.rectangle, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.arrow, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.dimension, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.circle, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.linkedView, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.note, expected: 'sharedAnnotations.sidebar.line-label' },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: 'sharedAnnotations.sidebar.line-label' },

      {
        groupType: AnnotationGroupType.freehandHighlighter,
        expected: 'sharedAnnotations.sidebar.highlighter-label',
      },
      { groupType: AnnotationGroupType.lineHighlighter, expected: 'sharedAnnotations.sidebar.highlighter-label' },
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
});
