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
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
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

  const scalesServiceStub: Partial<ScalesService> = {
    scales$: of([<Scale>{ id: 'test' }, <Scale>{ id: 'noScale', scaleType: ScaleType.NoScale }]),
  };

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      activeCanvasCommand$: EMPTY,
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
      currentAnnotationQuantities$: EMPTY,
      currentLineItemQuantity$: EMPTY,
      drawingCompareMatrix$: EMPTY,
      selectedAnnotationSegmentsCount$: EMPTY,
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationId$: EMPTY,
      selectedAnnotationSegmentDetails$: EMPTY,
    });
    spyOnAllFunctions(annotationsFacade);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    stateService = MockService(StateService, {
      selectedDrawing$: EMPTY,
      isCurrentDrawingScaleIsometric$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, NgSelectModule, FormsModule, ReactiveFormsModule],
      declarations: [AnnotationDetailsComponent],
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: StateService, useValue: stateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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

  it('should get annotationDetails on ngOnInit()', () => {
    const data = {
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: [],
    } as AnnotationGroup;

    annotationsFacade.selectedAnnotationGroup$ = of(data);

    createComponent();

    expect(component.annotationGroupDetails).toEqual(data);
  });

  it('should get annotationCount on ngOnInit()', () => {
    annotationsFacade.annotationCount$ = of({
      counted: 2,
      totalCount: 2,
    });

    createComponent();

    annotationsFacade.annotationCount$.subscribe((data) => {
      expect(component.annotationCount).toEqual(data);
    });
  });

  it('should get selectedAnnotationSegmentsCount on ngOnInit()', () => {
    annotationsFacade.selectedAnnotationSegmentsCount$ = of({
      countedSegments: 2,
      totalCount: 2,
    });

    createComponent();

    annotationsFacade.selectedAnnotationSegmentsCount$.subscribe((data) => {
      expect(component.annotationSegmentsCount).toEqual(data);
    });
  });

  describe('selectedDrawing$', () => {
    it('should get selectedDrawing on ngOnInit()', () => {
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
        scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } },
      });

      createComponent();

      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toEqual('cm');
      });
    });

    it('should return undefined when drawing does not having UOM', () => {
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
        scale: { id: 'id' },
      });

      createComponent();

      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined();
      });
    });

    it('should return undefined when drawing does not having scale', () => {
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
      });

      createComponent();

      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined();
      });
    });

    it('should return undefined when drawing is null', () => {
      stateService.selectedDrawing$ = of(undefined);

      createComponent();

      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined();
      });
    });
  });

  it('should include all state scales + calibrated scale when the drawing scale is ISO', (done) => {
    stateService.isCurrentDrawingScaleIsometric$ = of(true);

    createComponent();

    component.scales$.subscribe((scales) => {
      expect(scales).toEqual(<Scale[]>[
        { id: 'test' },
        { id: 'noScale', scaleType: ScaleType.NoScale },
        { id: SCALE_TO_BE_CALIBRATED_ID, name: 'en.sharedAnnotations.canvas.calibratedScaleName' },
      ]);
      done();
    });
  });

  it('should include all state scales + calibrated scale - iso scale when the drawing scale is not ISO', (done) => {
    stateService.isCurrentDrawingScaleIsometric$ = of(false);

    createComponent();

    component.scales$.subscribe((scales) => {
      expect(scales).toEqual(<Scale[]>[
        { id: 'test' },
        { id: SCALE_TO_BE_CALIBRATED_ID, name: 'en.sharedAnnotations.canvas.calibratedScaleName' },
      ]);
      done();
    });
  });

  it('selectedAnnotationGroup$ should set detail scale and label value of workspace', () => {
    const mockDetailScale = { name: '1: 100' };
    const mockAnnotations = [{ detailScale: mockDetailScale, label: 'workspace 1' }];
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: mockAnnotations,
    });

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.annotationGroupDetails).toEqual(data);
      const workspace = data.annotations[0] as WorkspaceAnnotation;
      const detailScale = workspace.detailScale;
      expect(component.detailScale.value).toEqual(detailScale.name);
      expect(component.label.value).toBe(workspace.label);
    });
  });

  it('selectedAnnotationGroup$ should set undefined to detail scale and label value if annotations values are undefined', () => {
    const mockAnnotations = [{ detailScale: undefined, label: undefined }];
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: mockAnnotations,
    });

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      const workspace = data.annotations[0] as WorkspaceAnnotation;
      expect(component.detailScale.value).toEqual(workspace.detailScale);
      expect(component.label.value).toEqual(workspace.label);
    });
  });

  it('selectedAnnotationGroup$ should not set detail scale and label if annotationGroupDetails is null', () => {
    annotationsFacade.selectedAnnotationGroup$ = of(null);

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.detailScale.value).toEqual(null);
    });
  });

  it('selectedAnnotationGroup$ should set customDescription if user types an input', (done) => {
    annotationsFacade.selectedAnnotationGroup$ = of({
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: [{}],
      customDescription: 'inputTestAnnotationGroup',
    } as AnnotationGroup);

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe(() => {
      expect(component.customDescription).toEqual('inputTestAnnotationGroup');
      done();
    });
  });

  it('selectedAnnotationGroup$ should NOT set customDescription if user does NOT types an input', (done) => {
    annotationsFacade.selectedAnnotationGroup$ = of({
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: [{}],
      customDescription: null,
    } as AnnotationGroup);

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe(() => {
      expect(component.customDescription).toEqual('');
      done();
    });
  });

  it('selectedAnnotationGroup$ should set text when grouptype is stickyNote ', () => {
    const mockAnnotations = [{ text: 'text data', groupType: AnnotationsConstants.GROUP_TYPE.stickyNote }];
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: mockAnnotations,
    });

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      const note = data.annotations[0] as NoteAnnotation;
      expect(component.text.value).toBe(note.text);
    });
  });

  describe('updateNoteTextValue$', () => {
    it('should update the value from note after 1000ms if user types an input', fakeAsync(() => {
      const noteText = 'noteTest';

      createComponent();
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

      component.onChangeCustomDescriptionText(customDescription);

      tick(1);

      expect(annotationsFacade.updateAnnotationProperties).not.toHaveBeenCalledWith(
        jasmine.objectContaining({ customDescription: customDescription })
      );

      tick(1000);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith(
        jasmine.objectContaining({ customDescription: customDescription })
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

    component.label.setValue(label);
    component.onWorkspaceLabelChanged();

    expect(annotationsFacade.selectedAnnotationWorkspaceLabelChanged).toHaveBeenCalledWith('workspace test');
  });

  it('onWorkspaceLabelChanged should not call selectedAnnotationWorkspaceLabelChanged on facade if label is invalid', () => {
    createComponent();

    component.label.setValue('');

    component.onWorkspaceLabelChanged();

    expect(annotationsFacade.selectedAnnotationWorkspaceLabelChanged).not.toHaveBeenCalled();
  });

  it('onWorkspaceDetailScaleChanged should call selectedAnnotationWorkspaceDetailScaleChanged on facade to update workspace detail scale', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    createComponent();

    const mockDetailScale = <Scale>{ id: 'id', drawingUoM: { abbreviation: 'cm' } };

    component.onWorkspaceDetailScaleChanged(mockDetailScale);

    expect(annotationsFacade.selectedAnnotationWorkspaceDetailScaleChanged).toHaveBeenCalledWith(mockDetailScale);
  });

  describe('countedValueByAnnotationId$', () => {
    it('should get includeInCount', () => {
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
        });
      });
    });

    it('should get includeInCount as false when all annotations are uncounted', () => {
      annotationsFacade.selectedAnnotationId$ = of(<any>{
        selectedAnnotationId: '123',
        user: { id: 'id', name: 'test' },
      });
      annotationsFacade.countedValueByAnnotationId$ = of(false);

      createComponent();

      component.annotationCount = { counted: 0, totalCount: 2 };

      annotationsFacade.selectedAnnotationId$.subscribe(() => {
        annotationsFacade.countedValueByAnnotationId$.subscribe((counted) => {
          expect(component.includeInCount).toBeFalsy();
        });
      });
    });

    it('should get includeInCount as null when selectedAnnotationId is null', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationId$ = of(null);
      annotationsFacade.countedValueByAnnotationId$ = of(true);

      annotationsFacade.selectedAnnotationId$.subscribe((id) => {
        expect(id).toBeNull();
      });
    });
  });

  it('should call onIncludeInCountChange', () => {
    const event = { target: { checked: true } };

    createComponent();

    component.onIncludeInCountChange(event);

    expect(annotationsFacade.includeInCount).toHaveBeenCalled();
  });

  it('should call onIncludeInLengthChange', () => {
    const event = { target: { checked: true } };

    createComponent();

    component.onIncludeInLengthChange(event);

    expect(annotationsFacade.includeInLength).toHaveBeenCalled();
  });

  describe('selectedAnnotationSegmentDetails$', () => {
    it('should set details of selected annotation segment', () => {
      const mockAnnotationSegmentDetails = { annotation: {}, includeInLength: true };
      annotationsFacade.selectedAnnotationSegmentDetails$ = of(<any>mockAnnotationSegmentDetails);

      createComponent();

      annotationsFacade.selectedAnnotationSegmentDetails$.subscribe((data) => {
        expect(component.selectedAnnotationSegment).toEqual(data.annotation);
        expect(component.includeInLength).toEqual(data.includeInLength);
      });
    });

    it('should set undefined if selected annotation segment value is undefined', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationSegmentDetails$ = of(undefined);

      createComponent();

      annotationsFacade.selectedAnnotationSegmentDetails$.subscribe((data) => {
        expect(component.selectedAnnotationSegment).toBeUndefined();
        expect(component.includeInLength).toBeFalsy();
      });
    });
  });

  describe('canDisplayAreaAndPerimeter', () => {
    [
      AnnotationsConstants.GROUP_TYPE.circle,
      AnnotationsConstants.GROUP_TYPE.rectangle,
      AnnotationsConstants.GROUP_TYPE.connectedPolygon,
      AnnotationsConstants.GROUP_TYPE.areaAnnotation,
    ].forEach((groupType) => {
      it(`should return true for groupType = '${groupType}'`, () => {
        annotationsFacade.selectedAnnotationGroup$ = of(<any>{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: [
            {
              groupType: groupType,
            },
          ],
        });

        createComponent();

        expect(component.canDisplayAreaAndPerimeter).toBeTruthy();
      });
    });

    [AnnotationsConstants.GROUP_TYPE.arrow].forEach((groupType) => {
      it(`should return false for groupType = '${groupType}'`, () => {
        annotationsFacade.selectedAnnotationGroup$ = of(<any>{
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
      AnnotationsConstants.GROUP_TYPE.connectedLine,
      AnnotationsConstants.GROUP_TYPE.searchResults,
      AnnotationsConstants.GROUP_TYPE.pointGroup,
      AnnotationsConstants.GROUP_TYPE.areaAnnotation,
    ].forEach((groupType) => {
      it(`should return true if groupType is '${groupType}'`, () => {
        createComponent();
        component.annotationType = groupType;
        const canShowAnnotationBadge = component.canShowAnnotationBadge;

        expect(canShowAnnotationBadge).toBeTruthy();
      });
    });

    [AnnotationsConstants.GROUP_TYPE.polygonWorkspace, AnnotationsConstants.GROUP_TYPE.highlighter].forEach(
      (groupType) => {
        it(`should return false if groupType is '${groupType}'`, () => {
          createComponent();
          component.annotationType = groupType;
          const canShowAnnotationBadge = component.canShowAnnotationBadge;

          expect(canShowAnnotationBadge).toBeFalsy();
        });
      }
    );
  });

  describe('canApplyCustomDescription', () => {
    [true, false].forEach((isTakeoff) => {
      it(`should ${isTakeoff ? 'allow' : 'NOT allow'} description section in side panel`, (done) => {
        (annotationObjectInfo.isTakeoffType as any as jasmine.Spy).and.returnValue(isTakeoff);
        annotationsFacade.selectedAnnotationGroup$ = of({
          id: 'gid',
          annotations: [{}],
        } as AnnotationGroup);

        createComponent();

        component.canApplyCustomDescription$.subscribe((allowed) => {
          expect(allowed).toEqual(isTakeoff);
          done();
        });
      });
    });
  });
});
