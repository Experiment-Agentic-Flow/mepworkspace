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
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { AnnotationDetailsComponent } from './annotation-details.component';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

fdescribe('AnnotationDetailsComponent', () => {
  let component: AnnotationDetailsComponent;
  let fixture: ComponentFixture<AnnotationDetailsComponent>;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;

  const scalesServiceStub: Partial<ScalesService> = {
    scales$: of([<Scale>{ id: 'test' }, <Scale>{ id: 'noScale', scaleType: ScaleType.NoScale }]),
  };
  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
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
      featureRecommendedProducts$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        NgSelectModule, FormsModule, ReactiveFormsModule
      ],
      declarations: [AnnotationDetailsComponent],
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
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

      const innerText = (fixture.nativeElement as HTMLElement).innerText;
      expect(innerText).toContain('3 @ 20 ft = 60 ft');
      expect(innerText).toContain('1 @ 15 ft = 15 ft');
    });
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
    const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('sharedAnnotations.canvas.calibratedScaleName')
          .and.returnValue('Scale Name');

    createComponent();

    component.scales$.subscribe((scales) => {
      expect(scales).toEqual(<Scale[]>[
        { id: 'test' },
        { id: 'noScale', scaleType: ScaleType.NoScale },
        { id: SCALE_TO_BE_CALIBRATED_ID, name: 'Scale Name' },
      ]);
      done();
    });
  });

  it('should include all state scales + calibrated scale - iso scale when the drawing scale is not ISO', (done) => {
    stateService.isCurrentDrawingScaleIsometric$ = of(false);
    const translocoService = TestBed.inject(TranslocoService);
        translocoService.translate = jasmine
          .createSpy('translate')
          .and.returnValue('')
          .withArgs('sharedAnnotations.canvas.calibratedScaleName')
          .and.returnValue('Scale Name');

    createComponent();

    component.scales$.subscribe((scales) => {
      expect(scales).toEqual(<Scale[]>[
        { id: 'test' },
        { id: SCALE_TO_BE_CALIBRATED_ID, name: 'Scale Name' },
      ]);
      done();
    });
  });

  it('selectedAnnotationGroup$ should set detail scale and label value of workspace', (done) => {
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
      done();
    });
  });

  it('selectedAnnotationGroup$ should set undefined to detail scale and label value if annotations values are undefined', (done) => {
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
      done();
    });
  });

  it('selectedAnnotationGroup$ should not set detail scale and label if annotationGroupDetails is null', (done) => {
    annotationsFacade.selectedAnnotationGroup$ = of(null);

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe(() => {
      expect(component.detailScale.value).toEqual(null);
      done();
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

  it('selectedAnnotationGroup$ should set sourceName if user types an input', (done) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureRecommendedProducts$ = of(true);
    annotationsFacade.selectedAnnotationGroup$ = of({
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: [{}],
      sourceName: 'inputTestAnnotationGroup',
    } as AnnotationGroup);

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe(() => {
      expect(component.sourceName).toEqual('inputTestAnnotationGroup');
      done();
    });
  });

  it('selectedAnnotationGroup$ should NOT set sourceName if user does NOT types an input', (done) => {
    const stateService = TestBed.inject(StateService);
    stateService.featureRecommendedProducts$ = of(true);
    annotationsFacade.selectedAnnotationGroup$ = of({
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: [{}],
      sourceName: "",
    } as AnnotationGroup);

    createComponent();

    annotationsFacade.selectedAnnotationGroup$.subscribe(() => {
      expect(component.sourceName).toEqual('');
      done();
    });
  });


  it('selectedAnnotationGroup$ should set text when grouptype is stickyNote ', (done) => {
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
      done();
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

  describe('updateSourceNameValue$', () => {
    it('should update the value from annotation tag section after 1000ms if user types an input', fakeAsync(() => {
      const sourceName = 'tagTest';

      createComponent();

      component.onChangeSourceNameText(sourceName);

      tick(1);

      expect(annotationsFacade.updateAnnotationProperties).not.toHaveBeenCalledWith(
        jasmine.objectContaining({ sourceName: sourceName })
      );

      tick(1000);

      expect(annotationsFacade.updateAnnotationProperties).toHaveBeenCalledWith(
        jasmine.objectContaining({ sourceName: sourceName })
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

  describe('canApplySourceName$', () => {
    [true, false].forEach((isTakeoff) => {
      it(`should ${isTakeoff ? 'allow' : 'NOT allow'} annotation tag section in side panel`, (done) => {
      const stateService = TestBed.inject(StateService);
      stateService.featureRecommendedProducts$ = of(true);
        (annotationObjectInfo.isTakeoffType as any as jasmine.Spy).and.returnValue(isTakeoff);
        annotationsFacade.selectedAnnotationGroup$ = of({
          id: 'gid',
          annotations: [{}],
        } as AnnotationGroup);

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
      stateService.featureRecommendedProducts$ = of(true);
        (annotationObjectInfo.isTakeoffType as any as jasmine.Spy).and.returnValue(hasFeatureFlag);
        annotationsFacade.selectedAnnotationGroup$ = of({
          id: 'gid',
          annotations: [{}],
        } as AnnotationGroup);

        createComponent();

        component.canApplySourceName$.subscribe((allowed) => {
          expect(allowed).toEqual(hasFeatureFlag);
          done();
        });
      });
    });
  });
});
