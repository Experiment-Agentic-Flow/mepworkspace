import { CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Signal, signal, TemplateRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationLayerComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  annotationDetailsCanvasPanelId,
  AnnotationGroup,
  AnnotationGroupType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { RightCanvasPanelData } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Action } from '@ngrx/store';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { hot } from 'jasmine-marbles';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { AnnotationAdderElevationComponent } from '../annotation-adder-elevation/annotation-adder-elevation.component';
import { AnnotationColorComponent } from '../annotation-color/annotation-color.component';
import { AnnotationDetailsComponent } from '../annotation-details/annotation-details.component';
import { AnnotationStyleInputsComponent } from '../annotation-style-inputs/annotation-style-inputs.component';
import { AnnotationStyleComponent } from '../annotation-style/annotation-style.component';
import {
  ANNOTATION_CUSTOM_SECTION_ID,
  ANNOTATION_PROPERTIES_SECTION_ID,
  annotationDetailsSectionsOrder_settingsKey,
  AnnotationPropertiesComponent,
  autoOpenAnnotationDetails_settingsKey,
  LAYER_SECTION_ID,
  STYLE_SECTION_ID,
} from './annotation-properties.component';

describe('AnnotationPropertiesComponent', () => {
  let component: AnnotationPropertiesComponent;
  let fixture: ComponentFixture<AnnotationPropertiesComponent>;
  let annotationsFacade: AnnotationsFacade;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let userSettingsApi: UserSettingsApi;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroupType$: EMPTY,
      toggleAnnotationDetailsPanel$: EMPTY,
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationGroups$: of([]),
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      rightCanvasPanelData: signal(undefined),
      setRightCanvasPanel: jest.fn(),
      closeRightCanvasPanel: jest.fn(),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      linkedSetting: (_key, defaultValue) => signal(defaultValue),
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
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: UserSettingsApi, useValue: userSettingsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent(inputs: { customPanel?: { template: TemplateRef<unknown>; title: Signal<string> } } = {}) {
    fixture = TestBed.createComponent(AnnotationPropertiesComponent);
    component = fixture.componentInstance;
    if ('customPanel' in inputs) {
      fixture.componentRef.setInput('customPanel', inputs.customPanel);
    }
    fixture.detectChanges();

    return component;
  }

  describe('constructor', () => {
    it('should open the annotation details panel', () => {
      const toggleAnnotationDetailsPanel = new Subject<Action<'[Annotations] Toggle Annotation Details Panel'>>();
      annotationsFacade.toggleAnnotationDetailsPanel$ = toggleAnnotationDetailsPanel;
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'rightCanvasPanelData')
        .mockImplementation(signal({ id: 'autoCount' } as RightCanvasPanelData));

      createComponent();

      toggleAnnotationDetailsPanel.next({ type: '[Annotations] Toggle Annotation Details Panel' });
      expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith({
        id: annotationDetailsCanvasPanelId,
        title: 'sharedAnnotations.annotationDetails.annotationDetails',
        templateRef: expect.any(TemplateRef),
        headerTemplateRef: expect.any(TemplateRef),
        onClose: expect.any(Function),
      });
    });

    it('should close the annotation details panel', () => {
      const toggleAnnotationDetailsPanel = new Subject<Action<'[Annotations] Toggle Annotation Details Panel'>>();
      annotationsFacade.toggleAnnotationDetailsPanel$ = toggleAnnotationDetailsPanel;
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'rightCanvasPanelData')
        .mockImplementation(signal({ id: annotationDetailsCanvasPanelId } as RightCanvasPanelData));

      createComponent();

      toggleAnnotationDetailsPanel.next({ type: '[Annotations] Toggle Annotation Details Panel' });
      expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).toHaveBeenCalledWith(annotationDetailsCanvasPanelId);
    });

    describe('autoOpenEnabled', () => {
      it('should open the annotation details panel when auto open option is enabled and a supported annotation group was selected', () => {
        const selectedAnnotationGroup = new BehaviorSubject<AnnotationGroup>(undefined);
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup;
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
          if (key === autoOpenAnnotationDetails_settingsKey) {
            return signal(true);
          }
          return signal(defaultValue);
        });

        createComponent();

        selectedAnnotationGroup.next({
          annotations: [{ groupType: AnnotationGroupType.rectangularWorkspace }],
        } as AnnotationGroup);
        fixture.detectChanges();

        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith({
          id: annotationDetailsCanvasPanelId,
          title: 'sharedAnnotations.annotationDetails.annotationDetails',
          templateRef: expect.any(TemplateRef),
          headerTemplateRef: expect.any(TemplateRef),
          onClose: expect.any(Function),
        });
      });

      [AnnotationGroupType.linkedView, AnnotationGroupType.image].forEach((groupType) => {
        it('should close the annotation details panel when auto open option is enabled and an unsupported annotation group was selected', () => {
          const selectedAnnotationGroup = new BehaviorSubject<AnnotationGroup>({
            annotations: [{ groupType: AnnotationGroupType.rectangularWorkspace }],
          } as AnnotationGroup);
          annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup;
          jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
            if (key === autoOpenAnnotationDetails_settingsKey) {
              return signal(true);
            }
            return signal(defaultValue);
          });

          createComponent();

          selectedAnnotationGroup.next({
            annotations: [{ groupType }],
          } as AnnotationGroup);
          fixture.detectChanges();

          expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).toHaveBeenCalledWith(annotationDetailsCanvasPanelId);
        });
      });

      it('should not toggle annotation details panel when auto open option is disabled', () => {
        annotationsFacade.selectedAnnotationGroup$ = of({
          annotations: [{ groupType: AnnotationGroupType.rectangularWorkspace }],
        } as AnnotationGroup);
        jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
          if (key === autoOpenAnnotationDetails_settingsKey) {
            return signal(false);
          }
          return signal(defaultValue);
        });

        createComponent();

        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).not.toHaveBeenCalled();
      });

      it('should enable by default the auto open option when user does not have it saved in user settings', () => {
        const selectedAnnotationGroup = new BehaviorSubject<AnnotationGroup>(undefined);
        annotationsFacade.selectedAnnotationGroup$ = selectedAnnotationGroup;

        createComponent();

        selectedAnnotationGroup.next({
          annotations: [{ groupType: AnnotationGroupType.rectangularWorkspace }],
        } as AnnotationGroup);
        fixture.detectChanges();

        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith({
          id: annotationDetailsCanvasPanelId,
          title: 'sharedAnnotations.annotationDetails.annotationDetails',
          templateRef: expect.any(TemplateRef),
          headerTemplateRef: expect.any(TemplateRef),
          onClose: expect.any(Function),
        });
      });
    });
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
      { groupType: AnnotationGroupType.pathway, expected: true },
      { groupType: AnnotationGroupType.avoidanceArea, expected: true },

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
      { groupType: AnnotationGroupType.pathway, expected: true },
      { groupType: AnnotationGroupType.avoidanceArea, expected: true },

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
      { groupType: AnnotationGroupType.lineHighlighter, expected: true },
      { groupType: AnnotationGroupType.pen, expected: true },
      { groupType: AnnotationGroupType.pathway, expected: true },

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
      {
        groupType: AnnotationGroupType.rectangularWorkspace,
        expected: 'sharedAnnotations.annotationDetails.line-label',
      },
      { groupType: AnnotationGroupType.polygonWorkspace, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.areaTakeoff, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.polygon, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.rectangle, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.lengthTakeoff, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.arrow, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.dimension, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.circle, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.manualCountTakeoff, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.linkedView, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.note, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.autoCountTakeoff, expected: 'sharedAnnotations.annotationDetails.line-label' },
      { groupType: AnnotationGroupType.pen, expected: 'sharedAnnotations.annotationDetails.line-label' },
      {
        groupType: AnnotationGroupType.freehandHighlighter,
        expected: 'sharedAnnotations.annotationDetails.highlighter-label',
      },
      {
        groupType: AnnotationGroupType.lineHighlighter,
        expected: 'sharedAnnotations.annotationDetails.highlighter-label',
      },
    ].forEach((testCase) => {
      it(`getLineLabel$ should be '${testCase.expected}' for groupType='${testCase.groupType}'`, () => {
        annotationsFacade.annotationGroupType$ = hot('a', { a: testCase.groupType });

        createComponent();

        expect(component.getLineLabel$).toBeObservable(hot('b', { b: testCase.expected }));
      });
    });
  });

  describe('setAutoOpen()', () => {
    [true, false].forEach((value) => {
      it(`should set autoOpen to ${value}`, () => {
        createComponent().setAutoOpen({ value });

        expect(component.autoOpenEnabled()).toBe(value);
      });
    });
  });

  describe('drop()', () => {
    it('should save the annotation details sections order', () => {
      createComponent().drop({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<CdkDropList>);
      expect(component.annotationDetailsSections().map((x) => x.id)).toEqual([
        LAYER_SECTION_ID,
        STYLE_SECTION_ID,
        ANNOTATION_PROPERTIES_SECTION_ID,
      ]);

      component.drop({ previousIndex: 1, currentIndex: 2 } as CdkDragDrop<CdkDropList>);
      expect(component.annotationDetailsSections().map((x) => x.id)).toEqual([
        LAYER_SECTION_ID,
        ANNOTATION_PROPERTIES_SECTION_ID,
        STYLE_SECTION_ID,
      ]);
    });
  });

  describe('toggleCollapse()', () => {
    it('should toggle the annotation details section collapsed state', () => {
      createComponent().toggleCollapse(STYLE_SECTION_ID);

      const updatedSection1 = component.annotationDetailsSections().find((section) => section.id === STYLE_SECTION_ID);
      expect(updatedSection1.collapsed).toBe(true);

      component.toggleCollapse(STYLE_SECTION_ID);

      const updatedSection2 = component.annotationDetailsSections().find((section) => section.id === STYLE_SECTION_ID);
      expect(updatedSection2.collapsed).toBe(false);
    });
  });

  describe('annotationDetailsSections', () => {
    it('should contain the annotation details sections', () => {
      createComponent();

      // Default order
      expect(component.annotationDetailsSections()).toMatchObject([
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);

      component.drop({ previousIndex: 0, currentIndex: 1 } as CdkDragDrop<CdkDropList>);
      // Updated order
      expect(component.annotationDetailsSections()).toMatchObject([
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);

      component.toggleCollapse(STYLE_SECTION_ID);
      // Updated collapsed state
      expect(component.annotationDetailsSections()).toMatchObject([
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          templateRef: expect.any(TemplateRef),
          collapsed: true,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);
    });

    it('should contain the custom section, if provided as input, in the default order and handle reordering and collapsing', () => {
      createComponent({ customPanel: { template: '' as any, title: signal('DummyTitle') } });

      // Default order
      const sections = component.annotationDetailsSections();
      expect(sections).toMatchObject([
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_CUSTOM_SECTION_ID,
          headerTitleKey: 'customPanel',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);

      expect(sections[3].headerTitle()).toBe('DummyTitle');

      // Updated order for the custom section
      component.drop({ previousIndex: 3, currentIndex: 0 } as CdkDragDrop<CdkDropList>);
      expect(component.annotationDetailsSections()).toMatchObject([
        {
          id: ANNOTATION_CUSTOM_SECTION_ID,
          headerTitleKey: 'customPanel',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);

      // Toggle collapse for the custom section
      component.toggleCollapse(ANNOTATION_CUSTOM_SECTION_ID);
      expect(component.annotationDetailsSections()).toMatchObject([
        {
          id: ANNOTATION_CUSTOM_SECTION_ID,
          headerTitleKey: 'customPanel',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: true,
        },
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);
    });

    it('should contain the custom section, if provided as input, in the order obtained from user settings', () => {
      jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
        if (key === annotationDetailsSectionsOrder_settingsKey) {
          return signal([
            STYLE_SECTION_ID,
            ANNOTATION_CUSTOM_SECTION_ID,
            LAYER_SECTION_ID,
            ANNOTATION_PROPERTIES_SECTION_ID,
          ]);
        }
        return signal(defaultValue);
      });

      createComponent({ customPanel: { template: '' as any, title: signal('AnotherDummyTitle') } });

      // Default order
      const sections = component.annotationDetailsSections();
      expect(sections).toMatchObject([
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_CUSTOM_SECTION_ID,
          headerTitleKey: 'customPanel',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);

      expect(sections[1].headerTitle()).toBe('AnotherDummyTitle');
    });

    it('should not contain the custom section, if not provided as input, even if it is in the user settings', () => {
      jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
        if (key === annotationDetailsSectionsOrder_settingsKey) {
          return signal([
            STYLE_SECTION_ID,
            ANNOTATION_CUSTOM_SECTION_ID,
            LAYER_SECTION_ID,
            ANNOTATION_PROPERTIES_SECTION_ID,
          ]);
        }
        return signal(defaultValue);
      });

      createComponent();
      fixture.componentRef.setInput('customPanel', undefined);
      fixture.detectChanges();

      // Default order
      const sections = component.annotationDetailsSections();
      expect(sections).toMatchObject([
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);

      expect(sections[0].headerTitle()).toBe(undefined);
      expect(sections[1].headerTitle()).toBe(undefined);
      expect(sections[2].headerTitle()).toBe(undefined);
    });

    it('should contain the custom section, if provided as input, even if is not in the user settings', () => {
      jest.spyOn(userSettingsApi, 'linkedSetting').mockImplementation((key, defaultValue) => {
        if (key === annotationDetailsSectionsOrder_settingsKey) {
          return signal([STYLE_SECTION_ID, LAYER_SECTION_ID, ANNOTATION_PROPERTIES_SECTION_ID]);
        }
        return signal(defaultValue);
      });

      createComponent();
      fixture.componentRef.setInput('customPanel', { template: '', title: signal('AnotherDummyTitle') });
      fixture.detectChanges();

      // Default order
      const sections = component.annotationDetailsSections();
      expect(sections).toMatchObject([
        {
          id: STYLE_SECTION_ID,
          headerTitleKey: 'style',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: LAYER_SECTION_ID,
          headerTitleKey: 'layer',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_PROPERTIES_SECTION_ID,
          headerTitleKey: 'annotationProperties',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
        {
          id: ANNOTATION_CUSTOM_SECTION_ID,
          headerTitleKey: 'customPanel',
          headerTitle: expect.any(Function),
          templateRef: expect.any(TemplateRef),
          collapsed: false,
        },
      ]);

      expect(sections[3].headerTitle()).toBe('AnotherDummyTitle');
    });
  });

  describe('annotationIconSrc', () => {
    it('should be the correct url', () => {
      createComponent();
      expect(component.annotationIconSrc).toBe(`/assets/estimation/images/annotation-graphical.svg`);
    });
  });
});
