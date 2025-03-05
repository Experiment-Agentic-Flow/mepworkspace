import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationLayerComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { hot } from 'jasmine-marbles';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationAdderElevationComponent } from '../annotation-adder-elevation/annotation-adder-elevation.component';
import { AnnotationColorComponent } from '../annotation-color/annotation-color.component';
import { AnnotationDetailsComponent } from '../annotation-details/annotation-details.component';
import { AnnotationStyleInputsComponent } from '../annotation-style-inputs/annotation-style-inputs.component';
import { AnnotationStyleComponent } from '../annotation-style/annotation-style.component';
import { AnnotationPropertiesComponent } from './annotation-properties.component';

describe('AnnotationPropertiesComponent', () => {
  let component: AnnotationPropertiesComponent;
  let fixture: ComponentFixture<AnnotationPropertiesComponent>;
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;
  let annotationObjectInfo: AnnotationObjectInfo;

  beforeEach(async () => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);

    stateService = MockService(StateService);

    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroupType$: EMPTY,
      isAnnotationDetailsPanelPinned$: of(true),
      selectedAnnotationGroups$: of([]),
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
        AngularSvgIconModule.forRoot(),
        HttpClientTestingModule,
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
        stateService.featureShowSourceName$ = of(true);
        jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(isTakeoff);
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
        stateService.featureShowSourceName$ = of(isFeatureFlagSet);
        jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(true);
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

  describe('isOpen$', () => {
    describe('if panel is NOT pinned', () => {
      beforeEach(() => {
        annotationsFacade.isAnnotationDetailsPanelPinned$ = of(false);
        annotationsFacade.isAnnotationDetailsPanelOpen$ = of(false);
      });

      it('should emit true, when the selected annotation is supported', async () => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [{ groupType: AnnotationGroupType.dimension }],
        } as AnnotationGroup);

        createComponent();
        jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
        component.ngOnInit();

        const isOpen = await firstValueFrom(component.isOpen$);

        expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalledWith(true);
        expect(isOpen).toBe(true);
        expect(component.showNoSelectedAnnotationMessage).toBe(false);
      });

      [AnnotationGroupType.linkedView, AnnotationGroupType.image].forEach((groupType) =>
        it(`should emit false, when the selected annotation is NOT supported (${groupType})`, async () => {
          annotationsFacade.selectedAnnotationGroup$ = of({
            annotations: [{ groupType }],
          } as AnnotationGroup);

          createComponent();
          jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
          component.ngOnInit();

          const isOpen = await firstValueFrom(component.isOpen$);

          expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalledWith(false);
          expect(isOpen).toBe(false);
        })
      );

      it('should emit false, when no annotation is selected', async () => {
        annotationsFacade.selectedAnnotationGroup$ = of(undefined);

        createComponent();
        jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
        component.ngOnInit();

        const isOpen = await firstValueFrom(component.isOpen$);

        expect(annotationsFacade.toggleAnnotationDetailsPanel).toHaveBeenCalledWith(false);
        expect(isOpen).toBe(false);
      });
    });

    describe('if panel is pinned open', () => {
      beforeEach(() => {
        annotationsFacade.isAnnotationDetailsPanelPinned$ = of(true);
        annotationsFacade.isAnnotationDetailsPanelOpen$ = of(true);
      });

      it('should emit true and NOT show "no selected" message, when the selected annotation is supported', async () => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [{ groupType: AnnotationGroupType.dimension }],
        } as AnnotationGroup);

        createComponent();
        jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
        component.ngOnInit();

        const isOpen = await firstValueFrom(component.isOpen$);

        expect(annotationsFacade.toggleAnnotationDetailsPanel).not.toHaveBeenCalled();
        expect(isOpen).toBe(true);
        expect(component.showNoSelectedAnnotationMessage).toBe(false);
      });

      [AnnotationGroupType.linkedView, AnnotationGroupType.image].forEach((groupType) =>
        it(`should emit true and show "no selected" message, when the selected annotation is NOT supported (${groupType})`, async () => {
          annotationsFacade.selectedAnnotationGroup$ = of({
            annotations: [{ groupType }],
          } as AnnotationGroup);

          createComponent();
          jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
          component.ngOnInit();

          const isOpen = await firstValueFrom(component.isOpen$);

          expect(annotationsFacade.toggleAnnotationDetailsPanel).not.toHaveBeenCalled();
          expect(isOpen).toBe(true);
          expect(component.showNoSelectedAnnotationMessage).toBe(true);
        })
      );

      it('should emit true and show "no selected" message, when no annotation is selected', async () => {
        annotationsFacade.selectedAnnotationGroup$ = of(undefined);

        createComponent();
        jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
        component.ngOnInit();

        const isOpen = await firstValueFrom(component.isOpen$);

        expect(annotationsFacade.toggleAnnotationDetailsPanel).not.toHaveBeenCalled();
        expect(isOpen).toBe(true);
        expect(component.showNoSelectedAnnotationMessage).toBe(true);
      });
    });

    describe('if panel is pinned closed', () => {
      beforeEach(() => {
        annotationsFacade.isAnnotationDetailsPanelPinned$ = of(true);
        annotationsFacade.isAnnotationDetailsPanelOpen$ = of(false);
      });

      it('should emit false, when the selected annotation is supported', async () => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [{ groupType: AnnotationGroupType.dimension }],
        } as AnnotationGroup);

        createComponent();
        jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
        component.ngOnInit();

        const isOpen = await firstValueFrom(component.isOpen$);

        expect(annotationsFacade.toggleAnnotationDetailsPanel).not.toHaveBeenCalled();
        expect(isOpen).toBe(false);
      });

      [AnnotationGroupType.linkedView, AnnotationGroupType.image].forEach((groupType) =>
        it(`should emit false, when the selected annotation is NOT supported (${groupType})`, async () => {
          annotationsFacade.selectedAnnotationGroup$ = of({
            annotations: [{ groupType }],
          } as AnnotationGroup);

          createComponent();
          jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
          component.ngOnInit();

          const isOpen = await firstValueFrom(component.isOpen$);

          expect(annotationsFacade.toggleAnnotationDetailsPanel).not.toHaveBeenCalled();
          expect(isOpen).toBe(false);
        })
      );

      it('should emit false, when no annotation is selected', async () => {
        annotationsFacade.selectedAnnotationGroup$ = of(undefined);

        createComponent();
        jest.spyOn(annotationsFacade, 'toggleAnnotationDetailsPanel');
        component.ngOnInit();

        const isOpen = await firstValueFrom(component.isOpen$);

        expect(annotationsFacade.toggleAnnotationDetailsPanel).not.toHaveBeenCalled();
        expect(isOpen).toBe(false);
      });
    });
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
      { groupType: AnnotationGroupType.pen, expected: false },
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
      { groupType: AnnotationGroupType.pen, expected: false },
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
      { groupType: AnnotationGroupType.pen, expected: true },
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
      { groupType: AnnotationGroupType.pen, expected: 'sharedAnnotations.sidebar.line-label' },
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
          jest.spyOn(annotationsFacade, 'pinAnnotationDetailsPanel');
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
