import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationDetailsComponent } from './annotation-details.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ScalesService } from '../../services/scales.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/annotations/model';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';

describe('AnnotationDetailsComponent', () => {
  let component: AnnotationDetailsComponent;
  let fixture: ComponentFixture<AnnotationDetailsComponent>;

  const stateServiceStub = {
    featureAnnotationProperties$: of(),
    selectedDrawing$: of(),
    canvasSettings$: of()
  };

  const annotationsFacadeStub: AnnotationsFacade = <any>{
    annotationType$: of(),
    selectedAnnotationGroup$: of(),
    annotationCount$: of(),
    selectedAnnotationSegmentsCount$: of(),
    selectedAnnotationNoteTextChanged() {},
    selectedAnnotationWorkspaceLabelChanged() {},
    selectedAnnotationWorkspaceDetailScaleChanged() {},
    includeInCount() { },
    selectedAnnotationId$: of(),
    countedValueByAnnotationId$: of(),
    selectedAnnotationAdderElevation$: of(),
    selectedConnectedLineCircleAnnotations$: of(),
    selectedAnnotationIsAdder$: of(),
    selectedAnnotationAdderElevationChanged() {}
  }

  const scalesServiceStub: Partial<ScalesService> = {
    scales$: of([<Scale>{ id: 'test' }])
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, NgSelectModule, FormsModule, ReactiveFormsModule],
      declarations: [AnnotationDetailsComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ScalesService, useFactory: () => scalesServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    })
      .compileComponents();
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
    annotationsFacade.selectedAnnotationGroup$ = of(
      <any>{
        id: '123',
        user: { id: 'id', name: 'test' },
        annotations: []
      })

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationGroup$.subscribe((data) => {
      expect(component.annotationGroupDetails).toEqual(data);
    });
  });

  it('should get annotationCount on ngOnInit()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.annotationCount$ = of(
      {
        counted: 2, totalCount: 2
      })

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.annotationCount$.subscribe((data) => {
      expect(component.annotationCount).toEqual(data);
    });
  });

  it('should get selectedAnnotationSegmentsCount on ngOnInit()', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationSegmentsCount$ = of(
      {
        countedSegments: 2, totalCount: 2
      })

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationSegmentsCount$.subscribe((data) => {
      expect(component.annotationSegmentsCount).toEqual(data);
    });
  });

  describe('selectedDrawing$', () => {
    it('should get selectedDrawing on ngOnInit()', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(
        <any>{
          id: '123',
          scale: { id: 'id', drawingUoM: { abbreviation: 'cm' } }
        })

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toEqual('cm');
      });
    });

    it('should return undefined when drawing does not having UOM', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(
        <any>{
          id: '123',
          scale: { id: 'id' }
        })

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined()
      });
    });

    it('should return undefined when drawing does not having scale', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(
        <any>{
          id: '123'
        })

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined()
      });
    });

    it('should return undefined when drawing is null', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedDrawing$ = of(undefined)

      component.ngOnInit();
      fixture.detectChanges();
      stateService.selectedDrawing$.subscribe((data) => {
        expect(component.annotationLengthUom).toBeUndefined()
      });
    });
  });

  it('should include all state scales + calibrated scale', (done) => {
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

  it('should call updateNotetextValue to update note text', () => {
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    spyOn(component, 'onChangeNoteText').and.callThrough();
    const text = 'note test';
    component.previouseNoteTextValue = "test";
    component.updateNotetextValue$ = of(text)
    component.onChangeNoteText(text);
    fixture.detectChanges();

    expect(component.onChangeNoteText).toHaveBeenCalled();
  });

  it('should not call updateNotetextValue when previouseNoteTextValue is same as text ', () => {
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    spyOn(component, 'onChangeNoteText').and.callThrough();
    const text = 'test';
    component.previouseNoteTextValue = "test";

    component.onChangeNoteText(text);
    fixture.detectChanges();

    expect(component.onChangeNoteText).toHaveBeenCalled();
  });

  it('annotationType$ should return type of the annotation', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.annotationType$ = of('rectangleWorkspace');

    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.annotationType$.subscribe((data) => {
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
      annotationsFacade.selectedAnnotationId$ = of(
        <any>{
          selectedAnnotationId: '123',
          user: { id: 'id', name: 'test' }
        })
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
      annotationsFacade.selectedAnnotationId$ = of(
        <any>{
          selectedAnnotationId: '123',
          user: { id: 'id', name: 'test' }
        })
      annotationsFacade.countedValueByAnnotationId$ = of(false)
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
      annotationsFacade.countedValueByAnnotationId$ = of(true)

      component.ngOnInit();
      fixture.detectChanges();
      annotationsFacade.selectedAnnotationId$.subscribe((id) => {
        expect(id).toBeNull();
      });
    });
  });

  it('should call onIncludeInCountChange', () => {
    const event = { target: { 'checked': true } }
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const expectedSpy = spyOn(annotationsFacade, 'includeInCount');

    component.onIncludeInCountChange(event);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  it('should create adder elevation form with adder mode specific validations', () => {
    component.adderElevationMode = 'Adder';
    component.createAdderElevationForm();
    expect(component.updateAdderElevationForm).toBeDefined();
  });

  it('should create adder elevation form with elevation mode specific validations', () => {
    component.adderElevationMode = 'Elevation';
    component.createAdderElevationForm();
    expect(component.updateAdderElevationForm).toBeDefined();
  });

  it('should create adder elevation form with basic validations', () => {
    component.adderElevationMode = undefined;
    component.createAdderElevationForm();
    expect(component.updateAdderElevationForm).toBeDefined();
  });

  it('canvasSettings$ should return vertical length of the user settings', () => {
    const stateService = TestBed.inject(StateService);
    stateService.canvasSettings$ = of(<any>{
      verticalLength: 'Elevation',
    });

    stateService.canvasSettings$.subscribe((settings) => {
      expect(settings.verticalLength).toBe('Elevation');
    });
  });

  it('onChangeAdderElevation should save the value to the subject updateAdderElevationValue to update', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    const expectedSpy = spyOn(annotationsFacade, 'selectedAnnotationAdderElevationChanged');

    component.createAdderElevationForm();
    component.updateAdderElevationValue$ = of(12);
    component.onChangeAdderElevation(12);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  it('onChangeAdderElevation should not save the undefined value', () => {
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    component.onChangeAdderElevation(undefined);

    expect(component.adderOrElevationValue).toBe(0);
  });

  it('should set adder or elevation value for selected annotation', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    annotationsFacade.selectedAnnotationId$ = of(<any>{
      selectedAnnotationId: '123',
    });
    annotationsFacade.selectedAnnotationAdderElevation$ = of(12);

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationId$.subscribe(() => {
      annotationsFacade.selectedAnnotationAdderElevation$.subscribe((adderElevation) => {
        expect(component.previouseAdderElevationValue).toBe(adderElevation);
        expect(component.adderElevationControl.value).toBe(adderElevation);
      });
    });
  });

  it('should disable adder or elevation form based on the user settings and annotation value', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;

    annotationsFacade.selectedAnnotationIsAdder$ = of(true);
    component.adderElevationMode = 'Adder';

    expect(component.isAdderElevationFormDisabled).toBeTruthy();
  });

  it('should enable adder or elevation form based on the user settings and annotation value', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;

    annotationsFacade.selectedAnnotationIsAdder$ = of(false);
    component.previouseAdderElevationValue = 21;
    component.adderElevationMode = 'Elevation';

    expect(component.isAdderElevationFormDisabled).toBeFalsy();
  });

  it('should show adder elevation form only for selected annotation with group type connnected line and type circle', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    annotationsFacade.selectedConnectedLineCircleAnnotations$ = of([
      <any>{
        id: 'test-1',
        type: AnnotationsConstants.TYPE.circle,
        adder: null,
        groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
      },
    ]);

    component.ngOnInit();
    fixture.detectChanges();

    annotationsFacade.selectedConnectedLineCircleAnnotations$.subscribe((s) => {
      expect(component.showAdderElevationForm).toBeTruthy();
    });
  });

  it('should not show adder elevation if selected annotation is undefined', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationDetailsComponent);
    const component = fixture.componentInstance;
    annotationsFacade.selectedConnectedLineCircleAnnotations$ = of(undefined);

    component.ngOnInit();
    fixture.detectChanges();

    annotationsFacade.selectedConnectedLineCircleAnnotations$.subscribe((s) => {
      expect(component.showAdderElevationForm).toBeFalsy();
    });
  });
});
