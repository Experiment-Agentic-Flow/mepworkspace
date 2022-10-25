import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup, SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { AnnotationDetailsComponent } from './annotation-details.component';

describe('AnnotationDetailsComponent', () => {
  let component: AnnotationDetailsComponent;
  let fixture: ComponentFixture<AnnotationDetailsComponent>;
  let annotationObjectInfo: AnnotationObjectInfo;

  const stateServiceStub = {
    featureAnnotationProperties$: of(),
    selectedDrawing$: of(),
    isCurrentDrawingScaleIsometric$: of(),
  };

  const annotationsFacadeStub: AnnotationsFacade = <any>{
    annotationGroupType$: of(),
    selectedAnnotationGroup$: of(),
    annotationCount$: of(),
    selectedAnnotationSegmentsCount$: of(),
    updateAnnotationProperties() {},
    selectedAnnotationNoteTextChanged() {},
    selectedAnnotationWorkspaceLabelChanged() {},
    selectedAnnotationWorkspaceDetailScaleChanged() {},
    includeInCount() {},
    selectedAnnotationId$: of(),
    countedValueByAnnotationId$: of(),
    selectedAnnotationSegmentDetails$: of(),
    includeInLength() {},
  };

  const scalesServiceStub: Partial<ScalesService> = {
    scales$: of([<Scale>{ id: 'test' }, <Scale>{ id: 'noScale', scaleType: ScaleType.NoScale }]),
  };

  beforeEach(async () => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, NgSelectModule, FormsModule, ReactiveFormsModule],
      declarations: [AnnotationDetailsComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get annotationDetails on ngOnInit()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: [],
    });

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.annotationGroupDetails).toEqual(data);
    });
  });

  it('should get annotationCount on ngOnInit()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.annotationCount$ = of({
      counted: 2,
      totalCount: 2,
    });

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.annotationCount$.subscribe((data) => {
      expect(component.annotationCount).toEqual(data);
    });
  });

  it('should get selectedAnnotationSegmentsCount on ngOnInit()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationSegmentsCount$ = of({
      countedSegments: 2,
      totalCount: 2,
    });

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationSegmentsCount$.subscribe((data) => {
      expect(component.annotationSegmentsCount).toEqual(data);
    });
  });

  describe('selectedDrawing$', () => {
    it('should get selectedDrawing on ngOnInit()', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
        scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } },
      });

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toEqual('cm');
      });
    });

    it('should return undefined when drawing does not having UOM', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
        scale: { id: 'id' },
      });

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined();
      });
    });

    it('should return undefined when drawing does not having scale', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(<any>{
        id: '123',
      });

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined();
      });
    });

    it('should return undefined when drawing is null', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(undefined);

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined();
      });
    });
  });

  it('should include all state scales + calibrated scale when the drawing scale is ISO', (done) => {
    const stateService = TestBed.inject(StateService);
    stateService.isCurrentDrawingScaleIsometric$ = of(true);
    fixture = TestBed.createComponent(AnnotationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnInit();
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
    const stateService = TestBed.inject(StateService);
    stateService.isCurrentDrawingScaleIsometric$ = of(false);
    fixture = TestBed.createComponent(AnnotationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.ngOnInit();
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
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: mockAnnotations,
    });

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.annotationGroupDetails).toEqual(data);
      const detailScale: Scale = data.annotations[0].detailScale as any;
      expect(component.detailScale.value).toEqual(detailScale.name);
      expect(component.label.value).toBe(data.annotations[0].label);
    });
  });

  it('selectedAnnotationGroup$ should set undefined to detail scale and label value if annotations values are undefined', () => {
    const mockAnnotations = [{ detailScale: undefined, label: undefined }];
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: mockAnnotations,
    });

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.detailScale.value).toEqual(data.annotations[0].detailScale);
      expect(component.label.value).toEqual(data.annotations[0].label);
    });
  });

  it('selectedAnnotationGroup$ should not set detail scale and label if annotationGroupDetails is null', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(null);

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.detailScale.value).toEqual(null);
    });
  });

  it('selectedAnnotationGroup$ should set customDescription if user types an input', (done) => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of({
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: [{ customDescription: 'inputTestAnnotation' }],
      customDescription: 'inputTestAnnotationGroup',
    } as AnnotationGroup);

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe(() => {
      expect(component.customDescription).toEqual('inputTestAnnotationGroup');
      done();
    });
  });

  it('selectedAnnotationGroup$ should NOT set customDescription if user does NOT types an input', (done) => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of({
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: [{ customDescription: null }],
      customDescription: null,
    } as AnnotationGroup);

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe(() => {
      expect(component.customDescription).toEqual('');
      done();
    });
  });

  it('selectedAnnotationGroup$ should set text when grouptype is stickyNote ', () => {
    const mockAnnotations = [{ text: 'text data', groupType: AnnotationsConstants.GROUP_TYPE.stickyNote }];
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationGroup$ = of(<any>{
      id: '123',
      user: { id: 'id', name: 'test' },
      annotations: mockAnnotations,
    });

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.text.value).toBe(data.annotations[0].text);
    });
  });

  describe('updateNoteTextValue$', () => {
    it('should update the value from note after 1000ms if user types an input', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const fixture = TestBed.createComponent(AnnotationDetailsComponent);
      const component = fixture.componentInstance;
      const noteText = 'noteTest';

      spyOn(annotationsFacade, 'selectedAnnotationNoteTextChanged');

      fixture.detectChanges();
      component.onChangeNoteText(noteText);

      tick(1);

      expect(annotationsFacade.selectedAnnotationNoteTextChanged).not.toHaveBeenCalledWith(noteText);

      tick(1000);

      expect(annotationsFacade.selectedAnnotationNoteTextChanged).toHaveBeenCalledWith(noteText);
    }));
  });

  describe('updateCustomDescriptionTextValue$', () => {
    it('should update the value from description section after 1000ms if user types an input', fakeAsync(() => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      const fixture = TestBed.createComponent(AnnotationDetailsComponent);
      const component = fixture.componentInstance;
      const customDescription = 'descriptionTest';

      spyOn(annotationsFacade, 'updateAnnotationProperties');

      fixture.detectChanges();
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
    annotationsFacade.annotationGroupType$ = of('rectangleWorkspace');

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.annotationGroupType$.subscribe((data) => {
      expect(component.annotationType).toEqual(data);
    });
  });

  it('onWorkspaceLabelChanged should call selectedAnnotationWorkspaceLabelChanged on facade to update workspace name without whitespace', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    const label = '                   workspace test';
    fixture.detectChanges();

    component.label.setValue(label);
    const annotationsFacadeSpy = spyOn(annotationsFacade, 'selectedAnnotationWorkspaceLabelChanged');
    component.onWorkspaceLabelChanged();

    expect(annotationsFacadeSpy).toHaveBeenCalledWith('workspace test');
  });

  it('onWorkspaceLabelChanged should not call selectedAnnotationWorkspaceLabelChanged on facade if label is invalid', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.label.setValue('');
    const annotationsFacadeSpy = spyOn(annotationsFacade, 'selectedAnnotationWorkspaceLabelChanged');
    component.onWorkspaceLabelChanged();

    expect(annotationsFacadeSpy).not.toHaveBeenCalled();
  });

  it('onWorkspaceDetailScaleChanged should call selectedAnnotationWorkspaceDetailScaleChanged on facade to update workspace detail scale', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    const mockDetailScale = <Scale>{ id: 'id', drawingUoM: { abbreviation: 'cm' } };
    fixture.detectChanges();

    const annotationsFacadeSpy = spyOn(annotationsFacade, 'selectedAnnotationWorkspaceDetailScaleChanged');
    component.onWorkspaceDetailScaleChanged(mockDetailScale);

    expect(annotationsFacadeSpy).toHaveBeenCalledWith(mockDetailScale);
  });

  describe('countedValueByAnnotationId$', () => {
    it('should get includeInCount', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationId$ = of(<any>{
        selectedAnnotationId: '123',
        user: { id: 'id', name: 'test' },
      });
      annotationsFacade.countedValueByAnnotationId$ = of(true);
      component.annotationCount = { counted: 1, totalCount: 2 };

      component.ngOnInit();
      fixture.detectChanges();
      annotationsFacade.selectedAnnotationId$.subscribe(() => {
        annotationsFacade.countedValueByAnnotationId$.subscribe((counted) => {
          expect(component.includeInCount).toEqual(counted);
        });
      });
    });

    it('should get includeInCount as false when all annotations are uncounted', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationId$ = of(<any>{
        selectedAnnotationId: '123',
        user: { id: 'id', name: 'test' },
      });
      annotationsFacade.countedValueByAnnotationId$ = of(false);
      component.annotationCount = { counted: 0, totalCount: 2 };

      component.ngOnInit();
      fixture.detectChanges();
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

      component.ngOnInit();
      fixture.detectChanges();
      annotationsFacade.selectedAnnotationId$.subscribe((id) => {
        expect(id).toBeNull();
      });
    });
  });

  it('should call onIncludeInCountChange', () => {
    const event = { target: { checked: true } };
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const expectedSpy = spyOn(annotationsFacade, 'includeInCount');

    component.onIncludeInCountChange(event);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  it('should call onIncludeInLengthChange', () => {
    const event = { target: { checked: true } };
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const expectedSpy = spyOn(annotationsFacade, 'includeInLength');

    component.onIncludeInLengthChange(event);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  describe('selectedAnnotationSegmentDetails$', () => {
    it('should set details of selected annotation segment', () => {
      const mockAnnotationSegmentDetails = { annotation: {}, includeInLength: true };
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationSegmentDetails$ = of(<any>mockAnnotationSegmentDetails);

      const fixture = TestBed.createComponent(AnnotationDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      annotationsFacade.selectedAnnotationSegmentDetails$.subscribe((data) => {
        expect(component.selectedAnnotationSegment).toEqual(data.annotation);
        expect(component.includeInLength).toEqual(data.includeInLength);
      });
    });

    it('should set undefined if selected annotation segment value is undefined', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      annotationsFacade.selectedAnnotationSegmentDetails$ = of(undefined);

      const fixture = TestBed.createComponent(AnnotationDetailsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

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
        const annotationsFacade = TestBed.inject(AnnotationsFacade);

        annotationsFacade.selectedAnnotationGroup$ = of(<any>{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: [
            {
              groupType: groupType,
            },
          ],
        });

        component.ngOnInit();
        fixture.detectChanges();
        const canDisplay = component.canDisplayAreaAndPerimeter();

        expect(canDisplay).toBeTruthy();
      });
    });

    [AnnotationsConstants.GROUP_TYPE.arrow].forEach((groupType) => {
      it(`should return false for groupType = '${groupType}'`, () => {
        const annotationsFacade = TestBed.inject(AnnotationsFacade);

        annotationsFacade.selectedAnnotationGroup$ = of(<any>{
          id: '123',
          user: { id: 'id', name: 'test' },
          annotations: [
            {
              groupType: groupType,
            },
          ],
        });

        component.ngOnInit();
        fixture.detectChanges();
        const canDisplay = component.canDisplayAreaAndPerimeter();

        expect(canDisplay).toBeFalsy();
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
        component.annotationType = groupType;
        const canShowAnnotationBadge = component.canShowAnnotationBadge;

        expect(canShowAnnotationBadge).toBeTruthy();
      });
    });

    [AnnotationsConstants.GROUP_TYPE.polygonWorkspace, AnnotationsConstants.GROUP_TYPE.highlighter].forEach(
      (groupType) => {
        it(`should return false if groupType is '${groupType}'`, () => {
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
        const annotationObjectInfo = TestBed.inject(AnnotationObjectInfo);
        spyOn(annotationObjectInfo, 'isTakeoffType').and.returnValue(isTakeoff);
        const annotationsFacade = TestBed.inject(AnnotationsFacade);
        annotationsFacade.selectedAnnotationGroup$ = of({
          id: 'gid',
          annotations: [{}],
        } as AnnotationGroup);

        const fixture = TestBed.createComponent(AnnotationDetailsComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.canApplyCustomDescription$.subscribe((allowed) => {
          expect(allowed).toEqual(isTakeoff);
          done();
        });
      });
    });
  });
});
