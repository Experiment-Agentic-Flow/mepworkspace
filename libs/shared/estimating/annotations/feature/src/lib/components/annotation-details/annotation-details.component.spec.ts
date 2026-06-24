import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationGroupWith,
  AnnotationType,
  LengthTakeoffAnnotationGroup,
  ManualCountTakeoffAnnotation,
  NoteAnnotationGroup,
  PolygonWorkspaceAnnotationGroup,
  RectangularWorkspaceAnnotationGroup,
  SCALE_TO_BE_CALIBRATED_ID,
  WorkspaceAnnotation,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationQuantityProcessor,
  AnnotationUpdateHelper,
  PathwayIntersectionHelper,
} from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  SharedGraphicalTakeoffApi,
  SharedGraphicalTakeoffFeatures,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { CanvasSettings, verticalLength } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { DxTooltipTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { SvgIconComponent } from 'angular-svg-icon';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { AnnotationDetailsComponent } from './annotation-details.component';

describe('AnnotationDetailsComponent', () => {
  let component: AnnotationDetailsComponent;
  let fixture: ComponentFixture<AnnotationDetailsComponent>;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationsFacade: AnnotationsFacade;
  let drawingsApi: DrawingsApi;
  let scalesService: ScalesService;
  let stateService: StateService;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let pathwayIntersectionHelper: PathwayIntersectionHelper;
  let annotationQuantityProcessor: AnnotationQuantityProcessor;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      annotationCount: signal(undefined),
      annotationGroups: signal(undefined),
      selectedCountAnnotations: signal(null),
      selectedAnnotationGroups: signal([]),
      selectedAnnotationIds: signal([]),
      selectedAnnotationSegmentDetails: signal(undefined),
      selectedAnnotationSegmentsCount: signal({ countedSegments: 0, totalCount: 0 }),
      scheduleAnnotationGroupUpdate: jest.fn(),
      clearSelectedAnnotations: jest.fn(),
      updateHelper: MockService(AnnotationUpdateHelper, {
        updateGroup_setCircleCounted: jest.fn(),
        updateGroup_setLineCounted: jest.fn(),
      }),
    });

    annotationObjectInfo = MockService(AnnotationObjectInfo, {
      supportSetEndpoint: jest.fn().mockReturnValue(false),
    });

    drawingsApi = MockService(DrawingsApi, {
      selectedDrawing: signal(undefined),
    });

    scalesService = MockService(ScalesService, {
      scales$: of([<Scale>{ id: 'test' }, <Scale>{ id: 'noScale', scaleType: ScaleType.NoScale }]),
    });

    stateService = MockService(StateService, {
      canvasSettings: signal({ verticalLength: verticalLength.elevation } as CanvasSettings),
      isCurrentDrawingScaleIsometric$: EMPTY,
      featureShowSourceName$: EMPTY,
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      setShowAddEndpointPopup: jest.fn().mockName('setShowAddEndpointPopup').mockImplementation(),
      highlightAnnotationGroupOnHover: jest.fn().mockName('highlightAnnotationGroupOnHover').mockImplementation(),
      clearAnnotationGroupHighlight: jest.fn().mockName('clearAnnotationGroupHighlight').mockImplementation(),
      selectAnnotationsByMeasurementIdsOnDrawing: jest
        .fn()
        .mockName('selectAnnotationsByMeasurementIdsOnDrawing')
        .mockImplementation(),
    });

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      autoBranching: signal(false),
    });

    pathwayIntersectionHelper = MockService(PathwayIntersectionHelper, {});
    spyOnAllFunctions(pathwayIntersectionHelper);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor, {});
    spyOnAllFunctions(annotationQuantityProcessor);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: false,
          },
        }),
        TranslocoLocaleModule,
        NgSelectModule,
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [AnnotationDetailsComponent, MockComponent(SvgIconComponent), DxTooltipTestDoubleComponent],
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: ScalesService, useValue: scalesService },
        { provide: StateService, useValue: stateService },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: PathwayIntersectionHelper, useValue: pathwayIntersectionHelper },
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        provideTranslocoLocale(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    // reset created component so that the one from a previous test is not used accidentally
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  describe('readonly properties', () => {
    describe('counted', () => {
      it('happy', () => {
        const selectedGroups = signal<AnnotationGroup[]>([]);
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(selectedGroups);
        const selectedAnnotationIds = signal<string[]>([]);
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(selectedAnnotationIds);

        createComponent();
        expect(component.counted()).toBe(false);

        selectedGroups.set([{ annotations: [{ id: 'aid' }] }] as AnnotationGroup[]);
        selectedAnnotationIds.set(['aid']);

        expect(component.counted()).toBe(false);

        selectedGroups.set([{ annotations: [{ id: 'aid', counted: true }] }] as AnnotationGroup[]);

        expect(component.counted()).toBe(true);
      });
    });

    describe('autoBranching feature', () => {
      it('should have autoBranching disabled by default', () => {
        createComponent();
        expect(component.canEnableAutoBranching()).toBe(false);
      });

      it('should have autoBranching enabled when FF is enabled and annotation group type is manualCountTakeoff', () => {
        jest.spyOn(annotationObjectInfo, 'supportSetEndpoint').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'autoBranching').mockImplementation(signal(true));
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'id1', groupType: AnnotationGroupType.manualCountTakeoff }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));

        createComponent();
        expect(component.canEnableAutoBranching()).toBe(true);
      });

      it('should have autoBranching enabled when FF is enabled and annotation group type is autoCountTakeoff', () => {
        jest.spyOn(annotationObjectInfo, 'supportSetEndpoint').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'autoBranching').mockImplementation(signal(true));
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'id1', groupType: AnnotationGroupType.autoCountTakeoff }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));

        createComponent();
        expect(component.canEnableAutoBranching()).toBe(true);
      });

      it('should have autoBranching disabled when FF is disabled and annotation group type is manualCountTakeoff', () => {
        jest.spyOn(annotationObjectInfo, 'supportSetEndpoint').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'autoBranching').mockImplementation(signal(false));
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'id1', groupType: AnnotationGroupType.manualCountTakeoff }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));

        createComponent();
        expect(component.canEnableAutoBranching()).toBe(false);
      });

      it('should have autoBranching disabled when FF is enabled and annotation group type is not manualCountTakeoff or autoCountTakeoff', () => {
        jest.spyOn(annotationObjectInfo, 'supportSetEndpoint').mockImplementation(signal(false));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'autoBranching').mockImplementation(signal(true));
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'id1', groupType: AnnotationGroupType.rectangularWorkspace }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));

        createComponent();
        expect(component.canEnableAutoBranching()).toBe(false);
      });

      it('should be disabled when multiple annotation groups are selected', () => {
        jest.spyOn(annotationObjectInfo, 'supportSetEndpoint').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'autoBranching').mockImplementation(signal(true));
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'id1', groupType: AnnotationGroupType.manualCountTakeoff }],
            } as AnnotationGroup,
            {
              annotations: [{ id: 'id2', groupType: AnnotationGroupType.autoCountTakeoff }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1', 'id2']));

        createComponent();
        expect(component.canEnableAutoBranching()).toBe(false);
      });

      it('should be disabled when multiple annotations are selected', () => {
        jest.spyOn(annotationObjectInfo, 'supportSetEndpoint').mockImplementation(signal(true));
        jest.spyOn(sharedGraphicalTakeoffFeatures, 'autoBranching').mockImplementation(signal(true));
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [
                { id: 'id1', groupType: AnnotationGroupType.manualCountTakeoff },
                { id: 'id2', groupType: AnnotationGroupType.manualCountTakeoff },
              ],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1', 'id2']));
        createComponent();
        expect(component.canEnableAutoBranching()).toBe(false);
      });
    });

    describe('area', () => {
      it('happy', () => {
        const selectedGroups = signal<AnnotationGroup[]>([]);
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(selectedGroups);
        const selectedAnnotationIds = signal<string[]>([]);
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(selectedAnnotationIds);

        createComponent();
        expect(component.area()).toBe(undefined);

        selectedGroups.set([{ annotations: [{ id: 'aid' }] }] as AnnotationGroup[]);
        selectedAnnotationIds.set(['aid']);

        expect(component.area()).toBe(undefined);

        selectedGroups.set([{ annotations: [{ id: 'aid', area: 23 }] }] as AnnotationGroup[]);

        expect(component.area()).toBe(23);
      });
    });

    describe('perimeter', () => {
      it('happy', () => {
        const selectedGroups = signal<AnnotationGroup[]>([]);
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(selectedGroups);
        const selectedAnnotationIds = signal<string[]>([]);
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(selectedAnnotationIds);

        createComponent();
        expect(component.perimeter()).toBe(undefined);

        selectedGroups.set([{ annotations: [{ id: 'aid' }] }] as AnnotationGroup[]);
        selectedAnnotationIds.set(['aid']);

        expect(component.perimeter()).toBe(undefined);

        selectedGroups.set([{ annotations: [{ id: 'aid', length: 47 }] }] as AnnotationGroup[]);

        expect(component.perimeter()).toBe(47);
      });
    });

    describe('adderInfo$', () => {
      it('should be used to display list of adder info', () => {
        drawingsApi.selectedDrawing = signal({
          id: 'drawing-id',
          scale: { id: 'scale-id', drawingUoM: { abbreviation: 'ft' } },
        } as Drawing);
        annotationsFacade.selectedGroupAdderInfo$ = of({
          adders: [
            { value: 20, count: 3 },
            { value: 15, count: 1 },
          ],
          countedLengthWithoutAdders: 23.46,
        });

        createComponent();

        expect(component.adderInfo$).toBe(annotationsFacade.selectedGroupAdderInfo$);

        const innerText = (fixture.nativeElement as HTMLElement).textContent;
        expect(innerText).toContain('3 @ 20 ft = 60 ft');
        expect(innerText).toContain('1 @ 15 ft = 15 ft');
      });
    });

    describe('selectedDrawing$', () => {
      it('should get selectedDrawing on ngOnInit()', () => {
        jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(
          signal({
            id: '123',
            scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } },
          } as Drawing)
        );

        createComponent();

        expect(component.annotationLengthUom()).toEqual('cm');
      });

      it('should return undefined when drawing does not having UOM', () => {
        jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(
          signal({
            id: '123',
            scale: { id: 'id' },
          } as Drawing)
        );

        createComponent();

        expect(component.annotationLengthUom()).toBeUndefined();
      });

      it('should return undefined when drawing does not having scale', () => {
        jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(
          signal({
            id: '123',
          } as Drawing)
        );

        createComponent();

        expect(component.annotationLengthUom()).toBeUndefined();
      });

      it('should return undefined when drawing is null', () => {
        jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(signal(undefined));

        createComponent();

        expect(component.annotationLengthUom()).toBeUndefined();
      });
    });

    describe('endPointName', () => {
      it('should return the endpoint name when the endPoint property is set and is selected an annotation', () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [
                { id: 'id1', groupType: AnnotationGroupType.manualCountTakeoff, endPoint: { name: 'Endpoint name' } },
              ],
            } as AnnotationGroup,
          ])
        );

        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));

        createComponent();

        expect(component.endPointName()).toEqual('Endpoint name');
      });

      it('should return undefined when the endPoint property is not set', () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'id1', groupType: AnnotationGroupType.lengthTakeoff }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));
        createComponent();
        expect(component.endPointName()).toBeUndefined();
      });

      it('should return undefined when there is no selected annotation', () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([]));
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal([]));
        createComponent();
        expect(component.endPointName()).toBeUndefined();
      });
    });

    describe('endpoint', () => {
      it('should return the endPoint object when annotation has endPoint', () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [
                {
                  id: 'id1',
                  groupType: AnnotationGroupType.manualCountTakeoff,
                  endPoint: { name: 'endPoint', adder: 10 },
                },
              ],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));
        createComponent();
        expect(component.endpoint()).toEqual({ name: 'endPoint', adder: 10 });
      });

      it('should return null when annotation has no endPoint property', () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'id1', groupType: AnnotationGroupType.lengthTakeoff }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));
        createComponent();
        expect(component.endpoint()).toBeNull();
      });

      it('should return null when no annotation is selected', () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([]));
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal([]));
        createComponent();
        expect(component.endpoint()).toBeNull();
      });
    });

    describe('isAdderMode', () => {
      it('should return true when verticalLength is adder', () => {
        jest
          .spyOn(stateService, 'canvasSettings')
          .mockImplementation(signal({ verticalLength: verticalLength.adder } as CanvasSettings));
        createComponent();
        expect(component.isAdderMode()).toBe(true);
      });

      it('should return false when verticalLength is elevation', () => {
        jest
          .spyOn(stateService, 'canvasSettings')
          .mockImplementation(signal({ verticalLength: verticalLength.elevation } as CanvasSettings));
        createComponent();
        expect(component.isAdderMode()).toBe(false);
      });
    });

    describe('endPointAdder', () => {
      it('should return 0 when endpoint has no adder', () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [
                {
                  id: 'id1',
                  groupType: AnnotationGroupType.manualCountTakeoff,
                  endPoint: { name: 'endPoint' },
                },
              ],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['id1']));
        createComponent();
        expect(component.endPointAdder()).toBe(0);
      });
    });

    describe('isSetEndpointDisabled', () => {
      it('should return true when selected drawing scale is isometric (NoScale)', () => {
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-id', scale: { scaleType: ScaleType.NoScale } } as Drawing));

        createComponent();

        expect(component.isSetEndpointDisabled()).toBe(true);
      });

      it('should return false when selected drawing scale is not isometric', () => {
        jest
          .spyOn(drawingsApi, 'selectedDrawing')
          .mockImplementation(signal({ id: 'drawing-id', scale: { scaleType: ScaleType.Imperial } } as Drawing));

        createComponent();

        expect(component.isSetEndpointDisabled()).toBe(false);
      });
    });
  });

  it('should include all state scales + calibrated scale when the drawing scale is ISO', (done) => {
    stateService.isCurrentDrawingScaleIsometric$ = of(true);

    createComponent();

    component.scales$.subscribe((scales) => {
      expect(scales).toEqual(<Scale[]>[{ id: 'test' }, { id: 'noScale', scaleType: ScaleType.NoScale }]);
      done();
    });
  });

  it('should include all state scales + calibrated scale - iso scale when the drawing scale is not ISO', (done) => {
    stateService.isCurrentDrawingScaleIsometric$ = of(false);

    createComponent();

    component.scales$.subscribe((scales) => {
      expect(scales).toEqual(<Scale[]>[{ id: 'test' }]);
      done();
    });
  });

  it('selectedAnnotationGroup$ should set detail scale and label value of workspace', () => {
    const mockDetailScale = { name: '1: 100' };
    const mockAnnotations = [{ id: 'aid', detailScale: mockDetailScale, label: 'workspace 1' }];
    annotationsFacade.selectedAnnotationGroups = signal(<AnnotationGroup[]>[
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: mockAnnotations,
      },
    ]);
    jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

    createComponent();

    const workspace = mockAnnotations[0] as WorkspaceAnnotation;
    const detailScale = workspace.detailScale;
    expect(component.workspaceForm.get('detailScale').value).toEqual(detailScale.name);
    expect(component.workspaceForm.controls.label.value).toBe(workspace.label);
  });

  it('selectedAnnotationGroup$ should set undefined to detail scale and label value if annotations values are undefined', () => {
    const mockAnnotations = [{ id: 'aid', detailScale: undefined, label: undefined }];
    jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
      signal([
        {
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: mockAnnotations,
        } as AnnotationGroup,
      ])
    );
    jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

    createComponent();

    expect(component.workspaceForm.get('detailScale').value).toEqual(undefined);
    expect(component.workspaceForm.controls.label.value).toEqual(undefined);
  });

  it('selectedAnnotationGroup$ should not set detail scale and label if annotationGroupDetails is null', () => {
    annotationsFacade.selectedAnnotationGroups$ = of(null);

    createComponent();

    expect(component.workspaceForm.get('detailScale').value).toEqual(null);
  });

  it('selectedAnnotationGroup$ should set customDescription if user types an input', () => {
    annotationsFacade.selectedAnnotationGroups = signal([
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: [{}],
        customDescription: 'inputTestAnnotationGroup',
      },
    ] as AnnotationGroup[]);

    createComponent();

    expect(component.customDescription()).toEqual('inputTestAnnotationGroup');
  });

  it('selectedAnnotationGroup$ should NOT set customDescription if user does NOT types an input', () => {
    annotationsFacade.selectedAnnotationGroups = signal([
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: [{}],
        customDescription: null,
      },
    ] as AnnotationGroup[]);

    createComponent();

    expect(component.customDescription()).toEqual('');
  });

  it('selectedAnnotationGroup$ should set sourceName if user types an input', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureShowSourceName$ = of(true);
    jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
      signal([
        {
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: [{}],
          sourceName: 'inputTestAnnotationGroup',
        },
      ] as AnnotationGroup[])
    );

    createComponent();

    expect(component.sourceName()).toEqual('inputTestAnnotationGroup');
  });

  it('selectedAnnotationGroup$ should NOT set sourceName if user does NOT types an input', () => {
    const stateService = TestBed.inject(StateService);
    stateService.featureShowSourceName$ = of(true);
    jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
      signal([
        {
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: [{}],
          sourceName: '',
        },
      ] as AnnotationGroup[])
    );

    createComponent();

    expect(component.sourceName()).toEqual('');
  });

  describe('updateNoteForm', () => {
    it('should set text when selected annotation group is note', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            text: 'text data',
            groupType: AnnotationGroupType.note,
          },
        ],
      } as NoteAnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));

      createComponent();

      expect(component.noteForm.get('text').value).toBe('text data');
    });
  });

  describe('onChangeNoteText', () => {
    it('should update the value from note after 1000ms if user types an input', fakeAsync(() => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            text: 'old text',
            type: AnnotationType.note,
            groupType: AnnotationGroupType.note,
          },
        ],
      } as NoteAnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));

      createComponent().onChangeNoteText('old text');
      expect(annotationsFacade.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled(); // same text, no update

      component.onChangeNoteText('new text');

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const groupClone = clone(group);
      updateFn(groupClone);
      expect(groupClone.annotations[0].text).toBe('new text');
      expect(group.annotations[0].text).toBe('old text');
    }));
  });

  describe('onChangeCustomDescriptionText', () => {
    it('should update the value from description section after 1000ms if user types an input', fakeAsync(() => {
      const group = {
        id: 'test-group-id',
        customDescription: 'old description',
        annotations: [],
      } as AnnotationGroupWith<'customDescription'>;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));

      createComponent().onChangeCustomDescriptionText('new description');

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const groupClone = clone(group);
      updateFn(groupClone);
      expect(groupClone.customDescription).toBe('new description');
      expect(group.customDescription).toBe('old description');
    }));
  });

  describe('onChangeSourceNameText', () => {
    it('should update sourceName of selected annotation group', fakeAsync(() => {
      const group = {
        id: 'test-group-id',
        sourceName: 'old source',
        annotations: [],
      } as AnnotationGroupWith<'sourceName'>;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));

      createComponent().onChangeSourceNameText('new source');

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const groupClone = clone(group);
      updateFn(groupClone);
      expect(groupClone.sourceName).toBe('new source');
      expect(group.sourceName).toBe('old source');
    }));
  });

  it('annotationType$ should return type of the annotation', () => {
    jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
      signal([
        {
          annotations: [{ id: 'aid', groupType: AnnotationGroupType.rectangularWorkspace }],
        } as AnnotationGroup,
      ])
    );
    jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

    createComponent();

    expect(component.groupType()).toEqual(AnnotationGroupType.rectangularWorkspace);
  });

  describe('onWorkspaceLabelChanged', () => {
    it('should update rectangular workspace label without whitespace', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            label: 'old label',
            groupType: AnnotationGroupType.rectangularWorkspace,
          },
        ],
      } as RectangularWorkspaceAnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));

      createComponent();
      component.workspaceForm.controls.label.setValue('                   new label');
      component.onWorkspaceLabelChanged();

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const groupClone = clone(group);
      updateFn(groupClone);
      expect(groupClone.annotations[0].label).toBe('new label');
      expect(group.annotations[0].label).toBe('old label');
    });

    it('should update polygon workspace label without whitespace', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            label: 'old label',
            groupType: AnnotationGroupType.polygonWorkspace,
          },
        ],
      } as PolygonWorkspaceAnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));

      createComponent();
      component.workspaceForm.controls.label.setValue('                   new label');
      component.onWorkspaceLabelChanged();

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const groupClone = clone(group);
      updateFn(groupClone);
      expect(groupClone.annotations[0].label).toBe('new label');
      expect(group.annotations[0].label).toBe('old label');
    });

    it('should not call selectedAnnotationWorkspaceLabelChanged on facade if label is invalid', () => {
      createComponent();

      component.workspaceForm.controls.label.setValue('');
      component.onWorkspaceLabelChanged();

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
    });
  });

  describe('onWorkspaceDetailScaleChanged', () => {
    it('should call selectedAnnotationWorkspaceDetailScaleChanged on facade to update workspace detail scale', () => {
      const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
      createComponent();
      jest.spyOn(annotationsFacade, 'selectedAnnotationWorkspaceDetailScaleChanged');

      const mockDetailScale = { id: 'id', drawingUoM: { abbreviation: 'cm' } } as WorkspaceDetailScale;

      component.onWorkspaceDetailScaleChanged(mockDetailScale);

      expect(annotationsFacade.selectedAnnotationWorkspaceDetailScaleChanged).toHaveBeenCalledWith(mockDetailScale);
    });
  });

  describe('onIncludeInCountChange', () => {
    it('should update counted value for selected circles', () => {
      const group = {
        id: 'test-group-id',
        annotations: [{ id: 'test-annotation-id' }],
      } as LengthTakeoffAnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));

      const e = { target: { checked: true } as HTMLInputElement as EventTarget } as Event;
      createComponent().onIncludeInCountChange(e);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const groupClone = clone(group);
      updateFn(groupClone);
      expect(annotationsFacade.updateHelper.updateGroup_setCircleCounted).toHaveBeenCalledWith(
        groupClone,
        ['test-annotation-id'],
        true
      );
    });
  });

  describe('onIncludeInLengthChange', () => {
    it('should update counted value for selected circles', () => {
      const group = {
        id: 'test-group-id',
        annotations: [{ id: 'test-annotation-id' }],
      } as LengthTakeoffAnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));

      const e = { target: { checked: true } as HTMLInputElement as EventTarget } as Event;
      createComponent().onIncludeInLengthChange(e);

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      const groupClone = clone(group);
      updateFn(groupClone);
      expect(annotationsFacade.updateHelper.updateGroup_setLineCounted).toHaveBeenCalledWith(
        groupClone,
        ['test-annotation-id'],
        true
      );
    });
  });

  describe('canDisplayAreaAndPerimeter', () => {
    [
      AnnotationGroupType.circle,
      AnnotationGroupType.rectangle,
      AnnotationGroupType.polygon,
      AnnotationGroupType.areaTakeoff,
    ].forEach((groupType) => {
      it(`should return true for groupType = '${groupType}'`, () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'aid', groupType }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

        expect(createComponent().canDisplayAreaAndPerimeter()).toBeTruthy();
      });
    });

    [AnnotationGroupType.arrow].forEach((groupType) => {
      it(`should return false for groupType = '${groupType}'`, () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'aid', groupType }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

        expect(createComponent().canDisplayAreaAndPerimeter()).toBeFalsy();
      });
    });
  });

  describe('canShowAnnotationBadge', () => {
    [
      AnnotationGroupType.lengthTakeoff,
      AnnotationGroupType.autoCountTakeoff,
      AnnotationGroupType.manualCountTakeoff,
      AnnotationGroupType.areaTakeoff,
    ].forEach((groupType) => {
      it(`should return true if groupType is '${groupType}'`, () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'aid', groupType }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

        expect(createComponent().isTakeoff()).toBeTruthy();
      });
    });

    [AnnotationGroupType.polygonWorkspace, AnnotationGroupType.freehandHighlighter].forEach((groupType) => {
      it(`should return false if groupType is '${groupType}'`, () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              annotations: [{ id: 'aid', groupType }],
            } as AnnotationGroup,
          ])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

        expect(createComponent().isTakeoff()).toBeFalsy();
      });
    });
  });

  describe('canApplyCustomDescription', () => {
    [true, false].forEach((isTakeoff) => {
      it(`should ${isTakeoff ? 'allow' : 'NOT allow'} annotation description section in side panel`, (done) => {
        jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(isTakeoff);
        annotationsFacade.selectedAnnotationGroups$ = of([
          {
            id: 'gid',
            annotations: [{}],
          },
        ] as AnnotationGroup[]);

        createComponent();

        component.canApplyCustomDescription$.subscribe((allowed) => {
          expect(allowed).toEqual(isTakeoff);
          done();
        });
      });
    });
  });

  describe('itemDescription', () => {
    it('should set item description value', (done) => {
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
        signal([
          {
            id: 'gid',
            annotations: [{}],
            description: 'item description',
          } as AnnotationGroup,
        ])
      );

      createComponent();

      component.itemDescription$.subscribe((itemDescription) => {
        expect(itemDescription).toEqual('item description');
        done();
      });
    });

    it('should not set item description value if selectedAnnotationGroups is bigger than 1', (done) => {
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
        signal([
          {
            id: 'gid',
            annotations: [{}],
            description: 'item description',
          } as AnnotationGroup,
          {
            id: 'gid2',
            annotations: [{}],
            description: 'item description 2',
          } as AnnotationGroup,
        ])
      );

      createComponent();

      component.itemDescription$.subscribe((itemDescription) => {
        expect(itemDescription).toBe('');
        done();
      });
    });
  });

  describe('canApplyRequiredDescription', () => {
    [AnnotationGroupType.pathway, AnnotationGroupType.avoidanceArea].forEach((groupType) => {
      it(`should return true if group type is ${groupType}`, () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              id: 'gid',
              annotations: [{ id: 'aid', groupType }],
            },
          ] as AnnotationGroup[])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));
        jest.spyOn(pathwayIntersectionHelper, 'getMeasurementsFollowingPathway').mockReturnValue([]);

        createComponent();

        expect(component.canApplyRequiredDescription()).toEqual(true);
      });
    });

    [AnnotationGroupType.pathway, AnnotationGroupType.avoidanceArea].forEach((groupType) => {
      it(`should return false if group type is NOT ${groupType}`, () => {
        jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(
          signal([
            {
              id: 'gid',
              annotations: [{ id: 'aid', groupType: 'not' + groupType }],
            },
          ] as AnnotationGroup[])
        );
        jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

        createComponent();

        expect(component.canApplyRequiredDescription()).toEqual(false);
      });
    });
  });

  describe('onWorkspaceDetailScaleChanged', () => {
    it('should', () => {
      const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
      createComponent();
      jest.spyOn(annotationsFacade, 'selectedAnnotationWorkspaceDetailScaleChanged');
      const scaleToBeCalibrated = { id: SCALE_TO_BE_CALIBRATED_ID } as WorkspaceDetailScale;

      component.onWorkspaceDetailScaleChanged(scaleToBeCalibrated);

      expect(annotationsFacade.selectedAnnotationWorkspaceDetailScaleChanged).toHaveBeenCalledWith(scaleToBeCalibrated);
    });
  });

  describe('canApplySourceName$', () => {
    [true, false].forEach((isTakeoff) => {
      it(`should ${isTakeoff ? 'allow' : 'NOT allow'} annotation tag section in side panel`, (done) => {
        const stateService = TestBed.inject(StateService);
        stateService.featureShowSourceName$ = of(true);
        jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(isTakeoff);

        annotationsFacade.selectedAnnotationGroups$ = of([
          {
            id: 'gid',
            annotations: [{}],
          },
        ] as AnnotationGroup[]);

        createComponent();

        component.canApplySourceName$.subscribe((allowed) => {
          expect(allowed).toEqual(isTakeoff);
          done();
        });
      });
    });

    [true, false].forEach((hasFeatureFlag) => {
      it(`should ${hasFeatureFlag ? 'allow' : 'NOT allow'} annotation tag section in side
       panel if recommended products feature flag is ${hasFeatureFlag} and is take off type of annotation`, (done) => {
        const stateService = TestBed.inject(StateService);
        stateService.featureShowSourceName$ = of(true);
        jest.spyOn(annotationObjectInfo, 'isTakeoffType').mockReturnValue(hasFeatureFlag);

        annotationsFacade.selectedAnnotationGroups$ = of([
          {
            id: 'gid',
            annotations: [{}],
          },
        ] as AnnotationGroup[]);

        createComponent();

        component.canApplySourceName$.subscribe((allowed) => {
          expect(allowed).toEqual(hasFeatureFlag);
          done();
        });
      });
    });
  });

  describe('setShowAddEndpointPopup()', () => {
    it('should call sharedGraphicalTakeoffApi.showAddEndpointPopup when drawing scale is not isometric', () => {
      jest
        .spyOn(drawingsApi, 'selectedDrawing')
        .mockImplementation(signal({ id: 'drawing-id', scale: { scaleType: ScaleType.Imperial } } as Drawing));

      createComponent();
      component.setShowAddEndpointPopup(true);
      expect(sharedGraphicalTakeoffApi.setShowAddEndpointPopup).toHaveBeenCalledExactlyOnceWith(true);

      (sharedGraphicalTakeoffApi.setShowAddEndpointPopup as jest.Mock).mockReset();
      component.setShowAddEndpointPopup(false);
      expect(sharedGraphicalTakeoffApi.setShowAddEndpointPopup).toHaveBeenCalledExactlyOnceWith(false);
    });

    it('should not call sharedGraphicalTakeoffApi.showAddEndpointPopup when drawing scale is isometric', () => {
      jest
        .spyOn(drawingsApi, 'selectedDrawing')
        .mockImplementation(signal({ id: 'drawing-id', scale: { scaleType: ScaleType.NoScale } } as Drawing));

      createComponent();
      component.setShowAddEndpointPopup(true);

      expect(sharedGraphicalTakeoffApi.setShowAddEndpointPopup).not.toHaveBeenCalled();
    });
  });

  describe('onDeleteEndpointName()', () => {
    it('should delete the endPoint property of the selected annotation', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
            endPoint: { name: 'Endpoint name' },
          },
        ],
      } as AnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));

      createComponent().onDeleteEndpointName();

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);
      expect((group.annotations[0] as ManualCountTakeoffAnnotation).endPoint).toBeNull();
    });
  });

  describe('onChangeEndpointName()', () => {
    it('should update the endPoint property of the selected annotation', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
            endPoint: { name: 'Old Endpoint name' },
          },
        ],
      } as AnnotationGroup;

      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));
      const newEndpointName = 'New Endpoint name';

      createComponent().onChangeEndpointName(newEndpointName);
      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);
      expect((group.annotations[0] as ManualCountTakeoffAnnotation).endPoint).toEqual({ name: newEndpointName });
    });

    it('should not update the endPoint property of the selected annotation if the form is invalid', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
            endPoint: { name: 'Old Endpoint name' },
          },
        ],
      } as AnnotationGroup;

      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));
      const newEndpointName = 'New Endpoint name';
      createComponent();
      jest.spyOn(component.endPointForm, 'invalid', 'get').mockReturnValue(true);
      component.onChangeEndpointName(newEndpointName);
      expect(annotationsFacade.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect((group.annotations[0] as ManualCountTakeoffAnnotation).endPoint).toEqual({ name: 'Old Endpoint name' });
    });

    it('should not update the endPoint property of the selected annotation if the name is empty', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
            endPoint: { name: 'Old Endpoint name' },
          },
        ],
      } as AnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));
      const newEndpointName = '   ';

      createComponent().onChangeEndpointName(newEndpointName);
      expect(annotationsFacade.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect((group.annotations[0] as ManualCountTakeoffAnnotation).endPoint).toEqual({ name: 'Old Endpoint name' });
    });

    it('should trim the new endpoint name', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
            endPoint: { name: 'Old Endpoint name' },
          },
        ],
      } as AnnotationGroup;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));
      const newEndpointName = '    New Endpoint name     ';
      createComponent().onChangeEndpointName(newEndpointName);
      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);
      expect((group.annotations[0] as ManualCountTakeoffAnnotation).endPoint).toEqual({ name: 'New Endpoint name' });
    });
  });

  describe('onChangeEndpointAdder()', () => {
    it('should update the adder value of the selected annotation endpoint', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
            endPoint: { name: 'endPoint', adder: 0 },
          },
        ],
      } as AnnotationGroup;

      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));

      createComponent().onChangeEndpointAdder('25');

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);
      expect((group.annotations[0] as ManualCountTakeoffAnnotation).endPoint).toEqual({ name: 'endPoint', adder: 25 });
    });

    it('should set adder to 0 when value is empty string', () => {
      const group = {
        id: 'test-group-id',
        annotations: [
          {
            id: 'test-annotation-id',
            groupType: AnnotationGroupType.manualCountTakeoff,
            endPoint: { name: 'endPoint', adder: 10 },
          },
        ],
      } as AnnotationGroup;

      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-annotation-id']));

      createComponent().onChangeEndpointAdder('');

      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);
      expect((group.annotations[0] as ManualCountTakeoffAnnotation).endPoint).toEqual({ name: 'endPoint', adder: 0 });
    });
  });

  describe('endPointForm.adder validation', () => {
    it('should be valid when adder is 0 or positive', () => {
      createComponent();
      component.endPointForm.controls.adder.setValue(0);
      expect(component.endPointForm.controls.adder.valid).toBe(true);

      component.endPointForm.controls.adder.setValue(10);
      expect(component.endPointForm.controls.adder.valid).toBe(true);
    });

    it('should be invalid when adder is negative', () => {
      createComponent();
      component.endPointForm.controls.adder.setValue(-1);
      expect(component.endPointForm.controls.adder.valid).toBe(false);
      expect(component.endPointForm.controls.adder.errors).toEqual({ min: { min: 0, actual: -1 } });
    });
  });

  describe('onChangeRequiredCustomDescriptionText()', () => {
    it('should update customDescription of selected pathway annotation group', () => {
      const group = {
        id: 'test-group-id',
        customDescription: 'old description',
        annotations: [],
      } as AnnotationGroupWith<'customDescription'>;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-group-id']));

      createComponent();

      jest.spyOn(component.requiredDescriptionForm, 'invalid', 'get').mockReturnValue(false);

      component.onChangeRequiredCustomDescriptionText('new description');

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);
      expect(group.customDescription).toEqual('new description');
    });

    it('should not update customDescription of selected pathway annotation group if the form is invalid', () => {
      const group = {
        id: 'test-group-id',
        customDescription: 'old description',
        annotations: [],
      } as AnnotationGroupWith<'customDescription'>;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-group-id']));

      createComponent();

      jest.spyOn(component.requiredDescriptionForm, 'invalid', 'get').mockReturnValue(true);

      component.onChangeRequiredCustomDescriptionText('new description');

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect(group.customDescription).toEqual('old description');
    });

    it('should not update customDescription of selected pathway annotation group if the description is the same', () => {
      const group = {
        id: 'test-group-id',
        customDescription: 'old description',
        annotations: [],
      } as AnnotationGroupWith<'customDescription'>;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-group-id']));

      createComponent();

      jest.spyOn(component.requiredDescriptionForm, 'invalid', 'get').mockReturnValue(false);

      component.onChangeRequiredCustomDescriptionText('old description');

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).not.toHaveBeenCalled();
      expect(group.customDescription).toEqual('old description');
    });

    it('should trim the new custom description', () => {
      const group = {
        id: 'test-group-id',
        customDescription: 'old description',
        annotations: [],
      } as AnnotationGroupWith<'customDescription'>;
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(signal([group]));
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['test-group-id']));

      createComponent();

      jest.spyOn(component.requiredDescriptionForm, 'invalid', 'get').mockReturnValue(false);

      component.onChangeRequiredCustomDescriptionText('    new description     ');

      expect(annotationsFacade.scheduleAnnotationGroupUpdate).toHaveBeenCalledWith(
        'test-group-id',
        expect.any(Function)
      );
      const updateFn = (annotationsFacade.scheduleAnnotationGroupUpdate as jest.Mock).mock.lastCall[1];
      updateFn(group);
      expect(group.customDescription).toEqual('new description');
    });
  });

  describe('measurementsFollowingPathway', () => {
    it('should return empty array when no pathway is selected', () => {
      annotationsFacade.selectedAnnotationGroups = signal([
        {
          id: 'non-pathway-group',
          annotations: [{ id: 'aid', groupType: AnnotationGroupType.lengthTakeoff }],
        },
      ] as AnnotationGroup[]);
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['aid']));

      createComponent();

      expect(component.measurementsFollowingPathway()).toEqual([]);
      expect(pathwayIntersectionHelper.getMeasurementsFollowingPathway).not.toHaveBeenCalled();
    });

    it('should return empty array when selectedAnnotationGroup is undefined', () => {
      annotationsFacade.selectedAnnotationGroups = signal([]);

      createComponent();

      expect(component.measurementsFollowingPathway()).toEqual([]);
      expect(pathwayIntersectionHelper.getMeasurementsFollowingPathway).not.toHaveBeenCalled();
    });

    it('should return empty array when pathway has no annotations', () => {
      annotationsFacade.selectedAnnotationGroups = signal([
        {
          id: 'pathway-group',
          annotations: [],
        },
      ] as AnnotationGroup[]);

      createComponent();

      expect(component.measurementsFollowingPathway()).toEqual([]);
      expect(pathwayIntersectionHelper.getMeasurementsFollowingPathway).not.toHaveBeenCalled();
    });

    it('should call pathwayIntersectionHelper and return mapped measurements when pathway is selected', () => {
      const pathwayGroup = {
        id: 'pathway-group',
        annotations: [{ id: 'pathway-aid', groupType: AnnotationGroupType.pathway }],
      } as AnnotationGroup;

      const followingGroup1 = {
        id: 'following-1',
        description: 'Test Description 1',
        estimateLineItemId: 'line-item-1',
      } as AnnotationGroup;

      const followingGroup2 = {
        id: 'following-2',
        customDescription: 'Custom Description 2',
        estimateLineItemId: null,
      } as AnnotationGroup;

      const followingGroup3 = {
        id: 'following-3',
        description: null,
        customDescription: null,
        estimateLineItemId: 'line-item-3',
      } as AnnotationGroup;

      const allGroups = [pathwayGroup, followingGroup1, followingGroup2, followingGroup3];

      annotationsFacade.selectedAnnotationGroups = signal([pathwayGroup]);
      annotationsFacade.annotationGroups = signal(allGroups);
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['pathway-aid']));

      jest
        .spyOn(pathwayIntersectionHelper, 'getMeasurementsFollowingPathway')
        .mockReturnValue([followingGroup1, followingGroup2, followingGroup3]);

      jest
        .spyOn(annotationQuantityProcessor, 'getMeasurementQuantities')
        .mockImplementation((group: AnnotationGroup) => {
          if (group.id === 'following-1') return { countedLength: 100 } as any;
          if (group.id === 'following-2') return { countedLength: 200 } as any;
          if (group.id === 'following-3') return { countedLength: 300 } as any;
          return {} as any;
        });

      createComponent();

      const result = component.measurementsFollowingPathway();

      expect(pathwayIntersectionHelper.getMeasurementsFollowingPathway).toHaveBeenCalledWith(allGroups, pathwayGroup);
      expect(result).toEqual([
        {
          id: 'following-1',
          description: 'Test Description 1',
          isLinked: true,
          totalLength: 100,
        },
        {
          id: 'following-2',
          description: 'Custom Description 2',
          isLinked: false,
          totalLength: 200,
        },
        {
          id: 'following-3',
          description: '',
          isLinked: true,
          totalLength: 300,
        },
      ]);
    });

    it('should prefer description over customDescription when both are present', () => {
      const pathwayGroup = {
        id: 'pathway-group',
        annotations: [{ id: 'pathway-aid', groupType: AnnotationGroupType.pathway }],
      } as AnnotationGroup;

      const followingGroup = {
        id: 'following-1',
        description: 'Primary Description',
        customDescription: 'Secondary Description',
        estimateLineItemId: 'line-item-1',
      } as AnnotationGroup;

      annotationsFacade.selectedAnnotationGroups = signal([pathwayGroup]);
      annotationsFacade.annotationGroups = signal([pathwayGroup, followingGroup]);
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['pathway-aid']));

      jest.spyOn(pathwayIntersectionHelper, 'getMeasurementsFollowingPathway').mockReturnValue([followingGroup]);

      jest
        .spyOn(annotationQuantityProcessor, 'getMeasurementQuantities')
        .mockReturnValue({ countedLength: 150 } as any);

      createComponent();

      const result = component.measurementsFollowingPathway();

      expect(result[0].description).toBe('Primary Description');
    });

    it('should return empty array when getMeasurementsFollowingPathway returns empty array', () => {
      const pathwayGroup = {
        id: 'pathway-group',
        annotations: [{ id: 'pathway-aid', groupType: AnnotationGroupType.pathway }],
      } as AnnotationGroup;

      annotationsFacade.selectedAnnotationGroups = signal([pathwayGroup]);
      annotationsFacade.annotationGroups = signal([pathwayGroup]);
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['pathway-aid']));

      jest.spyOn(pathwayIntersectionHelper, 'getMeasurementsFollowingPathway').mockReturnValue([]);

      createComponent();

      const result = component.measurementsFollowingPathway();

      expect(pathwayIntersectionHelper.getMeasurementsFollowingPathway).toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe('onMeasurementHover', () => {
    it('should call sharedGraphicalTakeoffApi.highlightAnnotationGroupOnHover', () => {
      createComponent();

      const measurementId = 'measurement-123';
      jest.spyOn(sharedGraphicalTakeoffApi, 'highlightAnnotationGroupOnHover');

      component.onMeasurementHover(measurementId);

      expect(sharedGraphicalTakeoffApi.highlightAnnotationGroupOnHover).toHaveBeenCalledWith(measurementId);
    });

    it('should call API method when called multiple times', () => {
      createComponent();

      jest.spyOn(sharedGraphicalTakeoffApi, 'highlightAnnotationGroupOnHover');

      component.onMeasurementHover('measurement-1');
      component.onMeasurementHover('measurement-2');

      expect(sharedGraphicalTakeoffApi.highlightAnnotationGroupOnHover).toHaveBeenCalledTimes(2);
      expect(sharedGraphicalTakeoffApi.highlightAnnotationGroupOnHover).toHaveBeenNthCalledWith(1, 'measurement-1');
      expect(sharedGraphicalTakeoffApi.highlightAnnotationGroupOnHover).toHaveBeenNthCalledWith(2, 'measurement-2');
    });
  });

  describe('onMeasurementLeave', () => {
    it('should call sharedGraphicalTakeoffApi.clearAnnotationGroupHighlight', () => {
      createComponent();

      jest.spyOn(sharedGraphicalTakeoffApi, 'clearAnnotationGroupHighlight');

      component.onMeasurementLeave();

      expect(sharedGraphicalTakeoffApi.clearAnnotationGroupHighlight).toHaveBeenCalledWith();
    });

    it('should handle multiple leave calls', () => {
      createComponent();

      jest.spyOn(sharedGraphicalTakeoffApi, 'clearAnnotationGroupHighlight');

      component.onMeasurementLeave();
      component.onMeasurementLeave();

      expect(sharedGraphicalTakeoffApi.clearAnnotationGroupHighlight).toHaveBeenCalledTimes(2);
    });
  });

  describe('onSelectAnnotationGroup()', () => {
    it('should select measurement on current drawing', () => {
      jest.spyOn(drawingsApi, 'selectedDrawing').mockImplementation(
        signal({
          id: 'drawing-Id',
          scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } },
        } as Drawing)
      );

      const measurementId = 'measurementId';
      createComponent().onSelectAnnotationGroup(measurementId);

      expect(sharedGraphicalTakeoffApi.selectAnnotationsByMeasurementIdsOnDrawing).toHaveBeenCalledExactlyOnceWith(
        [measurementId],
        'drawing-Id',
        false
      );
    });
  });

  function clone<T>(x: T): T {
    return JSON.parse(JSON.stringify(x));
  }
});
