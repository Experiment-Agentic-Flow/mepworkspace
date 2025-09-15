import { signal } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AnnotationGroup,
  AnnotationGroupType,
  NoteAnnotation,
  SCALE_TO_BE_CALIBRATED_ID,
  WorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { AnnotationDetailsComponent } from './annotation-details.component';

describe('AnnotationDetailsComponent', () => {
  let component: AnnotationDetailsComponent;
  let fixture: ComponentFixture<AnnotationDetailsComponent>;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;

  const scalesServiceStub: Partial<ScalesService> = {
    scales$: of([<Scale>{ id: 'test' }, <Scale>{ id: 'noScale', scaleType: ScaleType.NoScale }]),
  };

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      annotationCount$: EMPTY,
      annotationGroups$: EMPTY,
      annotationGroupType$: EMPTY,
      annotationLength$: EMPTY,
      annotationQtyOrLinkChanged$: EMPTY,
      annotationsDeleted$: EMPTY,
      annotationsSaved$: EMPTY,
      countedValueByAnnotationId$: EMPTY,
      currentAdderOrElevationValue$: EMPTY,
      currentAnnotation$: EMPTY,
      drawingCompareMatrix$: EMPTY,
      selectedAnnotationGroups$: EMPTY,
      selectedAnnotationSegmentsCount$: EMPTY,
      selectedAnnotationId$: EMPTY,
      selectedAnnotationSegmentDetails$: EMPTY,
    });

    annotationObjectInfo = MockService(AnnotationObjectInfo);

    stateService = MockService(StateService, {
      selectedDrawing$: EMPTY,
      isCurrentDrawingScaleIsometric$: EMPTY,
      featureShowSourceName$: EMPTY,
    });

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      autoBranching: signal(false),
    });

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
      declarations: [AnnotationDetailsComponent],
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: StateService, useValue: stateService },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        provideTranslocoLocale(),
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

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('ngOnDestroy', () => {
    it('should call next on the unsubscribe subject', () => {
      createComponent();
      jest.spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe.next).toHaveBeenCalled();
    });
  });

  describe('autoBranching feature', () => {
    it('should have autoBranching disabled by default', () => {
      createComponent();
      expect(component.enableAutoBranching).toBe(false);
    });

    it('should have autoBranching enabled when FF is enabled', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'autoBranching').mockImplementation(signal(true));

      createComponent();
      expect(component.enableAutoBranching).toBe(true);
    });
  });

  describe('adderInfo$', () => {
    it('should be used to display list of adder info', () => {
      stateService.selectedDrawing$ = of({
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

  it('should get annotationDetails on ngOnInit()', () => {
    const data = [
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: [],
      },
    ] as AnnotationGroup[];

    annotationsFacade.selectedAnnotationGroups$ = of(data);

    createComponent();

    expect(component.annotationGroupDetails).toEqual(data[0]);
  });

  it('should get annotationCount on ngOnInit()', (done) => {
    annotationsFacade.annotationCount$ = of({
      counted: 2,
      totalCount: 2,
    });

    createComponent();

    annotationsFacade.annotationCount$.subscribe((data) => {
      expect(component.annotationCount).toEqual(data);
      done();
    });
  });

  it('should get selectedAnnotationSegmentsCount on ngOnInit()', (done) => {
    annotationsFacade.selectedAnnotationSegmentsCount$ = of({
      countedSegments: 2,
      totalCount: 2,
    });

    createComponent();

    annotationsFacade.selectedAnnotationSegmentsCount$.subscribe((data) => {
      expect(component.annotationSegmentsCount).toEqual(data);
      done();
    });
  });

  describe('selectedDrawing$', () => {
    it('should get selectedDrawing on ngOnInit()', (done) => {
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
        scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } },
      });

      createComponent();

      stateService.selectedDrawing$.subscribe(() => {
        expect(component.annotationLengthUom).toEqual('cm');
        done();
      });
    });

    it('should return undefined when drawing does not having UOM', (done) => {
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
        scale: { id: 'id' },
      });

      createComponent();

      stateService.selectedDrawing$.subscribe(() => {
        expect(component.annotationLengthUom).toBeUndefined();
        done();
      });
    });

    it('should return undefined when drawing does not having scale', (done) => {
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
      });

      createComponent();

      stateService.selectedDrawing$.subscribe(() => {
        expect(component.annotationLengthUom).toBeUndefined();
        done();
      });
    });

    it('should return undefined when drawing is null', (done) => {
      stateService.selectedDrawing$ = of(undefined);

      createComponent();

      stateService.selectedDrawing$.subscribe(() => {
        expect(component.annotationLengthUom).toBeUndefined();
        done();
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

  it('selectedAnnotationGroup$ should set detail scale and label value of workspace', (done) => {
    const mockDetailScale = { name: '1: 100' };
    const mockAnnotations = [{ detailScale: mockDetailScale, label: 'workspace 1' }];
    annotationsFacade.selectedAnnotationGroups$ = of(<any>[
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: mockAnnotations,
      },
    ]);

    createComponent();

    annotationsFacade.selectedAnnotationGroups$.subscribe((data) => {
      expect(component.annotationGroupDetails).toEqual(data[0]);
      const workspace = data[0].annotations[0] as WorkspaceAnnotation;
      const detailScale = workspace.detailScale;
      expect(component.detailScale.value).toEqual(detailScale.name);
      expect(component.label.value).toBe(workspace.label);
      done();
    });
  });

  it('selectedAnnotationGroup$ should set undefined to detail scale and label value if annotations values are undefined', (done) => {
    const mockAnnotations = [{ detailScale: undefined, label: undefined }];
    annotationsFacade.selectedAnnotationGroups$ = of(<any>[
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: mockAnnotations,
      },
    ]);

    createComponent();

    annotationsFacade.selectedAnnotationGroups$.subscribe((data) => {
      const workspace = data[0].annotations[0] as WorkspaceAnnotation;
      expect(component.detailScale.value).toEqual(workspace.detailScale);
      expect(component.label.value).toEqual(workspace.label);
      done();
    });
  });

  it('selectedAnnotationGroup$ should not set detail scale and label if annotationGroupDetails is null', (done) => {
    annotationsFacade.selectedAnnotationGroups$ = of(null);

    createComponent();

    annotationsFacade.selectedAnnotationGroups$.subscribe(() => {
      expect(component.detailScale.value).toEqual(null);
      done();
    });
  });

  it('selectedAnnotationGroup$ should set customDescription if user types an input', (done) => {
    annotationsFacade.selectedAnnotationGroups$ = of([
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: [{}],
        customDescription: 'inputTestAnnotationGroup',
      },
    ] as AnnotationGroup[]);

    createComponent();

    annotationsFacade.selectedAnnotationGroups$.subscribe(() => {
      expect(component.customDescription).toEqual('inputTestAnnotationGroup');
      done();
    });
  });

  it('selectedAnnotationGroup$ should NOT set customDescription if user does NOT types an input', (done) => {
    annotationsFacade.selectedAnnotationGroups$ = of([
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: [{}],
        customDescription: null,
      },
    ] as AnnotationGroup[]);

    createComponent();

    annotationsFacade.selectedAnnotationGroups$.subscribe(() => {
      expect(component.customDescription).toEqual('');
      done();
    });
  });

  it('selectedAnnotationGroup$ should set sourceName if user types an input', (done) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureShowSourceName$ = of(true);
    annotationsFacade.selectedAnnotationGroups$ = of([
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: [{}],
        sourceName: 'inputTestAnnotationGroup',
      },
    ] as AnnotationGroup[]);

    createComponent();

    annotationsFacade.selectedAnnotationGroups$.subscribe(() => {
      expect(component.sourceName).toEqual('inputTestAnnotationGroup');
      done();
    });
  });

  it('selectedAnnotationGroup$ should NOT set sourceName if user does NOT types an input', (done) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureShowSourceName$ = of(true);
    annotationsFacade.selectedAnnotationGroups$ = of([
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: [{}],
        sourceName: '',
      },
    ] as AnnotationGroup[]);

    createComponent();

    annotationsFacade.selectedAnnotationGroups$.subscribe(() => {
      expect(component.sourceName).toEqual('');
      done();
    });
  });

  it('selectedAnnotationGroup$ should set text when grouptype is stickyNote ', (done) => {
    const mockAnnotations = [{ text: 'text data', groupType: AnnotationGroupType.note }];
    annotationsFacade.selectedAnnotationGroups$ = of(<any>[
      {
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: mockAnnotations,
      },
    ]);

    createComponent();

    annotationsFacade.selectedAnnotationGroups$.subscribe((data) => {
      const note = data[0].annotations[0] as NoteAnnotation;
      expect(component.text.value).toBe(note.text);
      done();
    });
  });

  describe('updateNoteTextValue$', () => {
    it('should update the value from note after 1000ms if user types an input', fakeAsync(() => {
      const noteText = 'noteTest';

      createComponent();
      jest.spyOn(annotationsFacade, 'selectedAnnotationNoteTextChanged');

      component.onChangeNoteText(noteText);

      tick(1);

      expect(annotationsFacade.selectedAnnotationNoteTextChanged).not.toHaveBeenCalledWith(noteText);

      tick(1000);

      expect(annotationsFacade.selectedAnnotationNoteTextChanged).toHaveBeenCalledWith(noteText);
    }));
  });

  describe('updateCustomDescriptionTextValue$', () => {
    it('should update the value from description section after 1000ms if user types an input', fakeAsync(() => {
      const customDescription = 'descriptionTest';

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');

      component.onChangeCustomDescriptionText(customDescription);

      tick(1);

      expect(annotationsFacade.updateAnnotationProperties).not.toHaveBeenCalledWith(
        expect.objectContaining({ customDescription: customDescription })
      );

      tick(1000);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith(
        expect.objectContaining({ customDescription: customDescription })
      );
    }));
  });

  describe('updateSourceNameValue$', () => {
    it('should update the value from annotation tag section after 1000ms if user types an input', fakeAsync(() => {
      const sourceName = 'tagTest';

      createComponent();
      jest.spyOn(annotationsFacade, 'updateAnnotationProperties');

      component.onChangeSourceNameText(sourceName);

      tick(1);

      expect(annotationsFacade.updateAnnotationProperties).not.toHaveBeenCalledWith(
        expect.objectContaining({ sourceName: sourceName })
      );

      tick(1000);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith(
        expect.objectContaining({ sourceName: sourceName })
      );
    }));
  });

  it('annotationType$ should return type of the annotation', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.annotationGroupType$ = of(AnnotationGroupType.rectangularWorkspace);

    createComponent();

    annotationsFacade.annotationGroupType$.subscribe((data) => {
      expect(component.annotationType).toEqual(data);
    });
  });

  it('onWorkspaceLabelChanged should call selectedAnnotationWorkspaceLabelChanged on facade to update workspace name without whitespace', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const label = '                   workspace test';

    createComponent();

    jest.spyOn(annotationsFacade, 'selectedAnnotationWorkspaceLabelChanged');

    component.label.setValue(label);
    component.onWorkspaceLabelChanged();

    expect(annotationsFacade.selectedAnnotationWorkspaceLabelChanged).toHaveBeenCalledWith('workspace test');
  });

  it('onWorkspaceLabelChanged should not call selectedAnnotationWorkspaceLabelChanged on facade if label is invalid', () => {
    createComponent();

    jest.spyOn(annotationsFacade, 'selectedAnnotationWorkspaceLabelChanged');

    component.label.setValue('');

    component.onWorkspaceLabelChanged();

    expect(annotationsFacade.selectedAnnotationWorkspaceLabelChanged).not.toHaveBeenCalled();
  });

  it('onWorkspaceDetailScaleChanged should call selectedAnnotationWorkspaceDetailScaleChanged on facade to update workspace detail scale', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    createComponent();
    jest.spyOn(annotationsFacade, 'selectedAnnotationWorkspaceDetailScaleChanged');

    const mockDetailScale = <Scale>{ id: 'id', drawingUoM: { abbreviation: 'cm' } };

    component.onWorkspaceDetailScaleChanged(mockDetailScale);

    expect(annotationsFacade.selectedAnnotationWorkspaceDetailScaleChanged).toHaveBeenCalledWith(mockDetailScale);
  });

  describe('countedValueByAnnotationId$', () => {
    it('should get includeInCount', (done) => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationId$ = of(<any>{
        selectedAnnotationId: '123',
        user: { id: 'id', name: 'test' },
      });
      annotationsFacade.countedValueByAnnotationId$ = of(true);

      createComponent();
      component.annotationCount = { counted: 1, totalCount: 2 };

      annotationsFacade.selectedAnnotationId$.subscribe(() => {
        annotationsFacade.countedValueByAnnotationId$.subscribe((counted) => {
          expect(component.includeInCount).toEqual(counted);
          done();
        });
      });
    });

    it('should get includeInCount as false when all annotations are uncounted', (done) => {
      annotationsFacade.selectedAnnotationId$ = of(<any>{
        selectedAnnotationId: '123',
        user: { id: 'id', name: 'test' },
      });
      annotationsFacade.countedValueByAnnotationId$ = of(false);

      createComponent();

      component.annotationCount = { counted: 0, totalCount: 2 };

      annotationsFacade.selectedAnnotationId$.subscribe(() => {
        annotationsFacade.countedValueByAnnotationId$.subscribe(() => {
          expect(component.includeInCount).toBeFalsy();
          done();
        });
      });
    });

    it('should get includeInCount as null when selectedAnnotationId is null', (done) => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationId$ = of(null);
      annotationsFacade.countedValueByAnnotationId$ = of(true);

      annotationsFacade.selectedAnnotationId$.subscribe((id) => {
        expect(id).toBeNull();
        done();
      });
    });
  });

  it('should call onIncludeInCountChange', () => {
    const event = { target: { checked: true } };

    createComponent();
    jest.spyOn(annotationsFacade, 'includeInCount');

    component.onIncludeInCountChange(event);

    expect(annotationsFacade.includeInCount).toHaveBeenCalled();
  });

  it('should call onIncludeInLengthChange', () => {
    const event = { target: { checked: true } };

    createComponent();
    jest.spyOn(annotationsFacade, 'includeInLength');

    component.onIncludeInLengthChange(event);

    expect(annotationsFacade.includeInLength).toHaveBeenCalled();
  });

  describe('selectedAnnotationSegmentDetails$', () => {
    it('should set details of selected annotation segment', (done) => {
      const mockAnnotationSegmentDetails = { annotation: {}, includeInLength: true };
      annotationsFacade.selectedAnnotationSegmentDetails$ = of(<any>mockAnnotationSegmentDetails);

      createComponent();

      annotationsFacade.selectedAnnotationSegmentDetails$.subscribe((data) => {
        expect(component.selectedAnnotationSegment).toEqual(data.annotation);
        expect(component.includeInLength).toEqual(data.includeInLength);
        done();
      });
    });

    it('should set undefined if selected annotation segment value is undefined', (done) => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationSegmentDetails$ = of(undefined);

      createComponent();

      annotationsFacade.selectedAnnotationSegmentDetails$.subscribe(() => {
        expect(component.selectedAnnotationSegment).toBeUndefined();
        expect(component.includeInLength).toBeFalsy();
        done();
      });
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
        annotationsFacade.selectedAnnotationGroups$ = of(<any>[
          {
            id: '123',
            user: { id: 'id', name: 'test' },
            annotations: [
              {
                groupType: groupType,
              },
            ],
          },
        ]);

        createComponent();

        expect(component.canDisplayAreaAndPerimeter).toBeTruthy();
      });
    });

    [AnnotationGroupType.arrow].forEach((groupType) => {
      it(`should return false for groupType = '${groupType}'`, () => {
        annotationsFacade.selectedAnnotationGroups$ = of(<any>{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: [
            {
              groupType: groupType,
            },
          ],
        });

        createComponent();

        expect(component.canDisplayAreaAndPerimeter).toBeFalsy();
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
        createComponent();
        component.annotationType = groupType;
        const canShowAnnotationBadge = component.canShowAnnotationBadge;

        expect(canShowAnnotationBadge).toBeTruthy();
      });
    });

    [AnnotationGroupType.polygonWorkspace, AnnotationGroupType.freehandHighlighter].forEach((groupType) => {
      it(`should return false if groupType is '${groupType}'`, () => {
        createComponent();
        component.annotationType = groupType;
        const canShowAnnotationBadge = component.canShowAnnotationBadge;

        expect(canShowAnnotationBadge).toBeFalsy();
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
      annotationsFacade.selectedAnnotationGroups$ = of([
        {
          id: 'gid',
          annotations: [{}],
          description: 'item description',
        } as AnnotationGroup,
      ]);

      createComponent();

      component.itemDescription$.subscribe((itemDescription) => {
        expect(itemDescription).toEqual('item description');
        done();
      });
    });

    it('should not set item description value if selectedAnnotationGroups is bigger than 1', (done) => {
      annotationsFacade.selectedAnnotationGroups$ = of([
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
      ]);

      createComponent();

      component.itemDescription$.subscribe((itemDescription) => {
        expect(itemDescription).toBeUndefined();
        done();
      });
    });
  });

  describe('onCalibrate$', () => {
    it('should call setCanvasTool with correct parameters', () => {
      const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
      createComponent();
      jest.spyOn(annotationsFacade, 'selectedAnnotationWorkspaceDetailScaleChanged');
      const scaleToBeCalibrated = { id: SCALE_TO_BE_CALIBRATED_ID } as Scale;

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
});
