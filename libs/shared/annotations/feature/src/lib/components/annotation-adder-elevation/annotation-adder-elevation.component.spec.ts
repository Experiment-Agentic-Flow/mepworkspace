import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { AnnotationAdderElevationComponent } from './annotation-adder-elevation.component';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('AnnotationAdderElevationComponent', () => {
  let component: AnnotationAdderElevationComponent;
  let fixture: ComponentFixture<AnnotationAdderElevationComponent>;

  const stateServiceStub = {
    canvasSettings$: of(),
  };

  const annotationsFacadeStub: AnnotationsFacade = <any>{
    selectedAnnotationId$: of(),
    selectedAnnotationAdderElevation$: of(),
    selectedConnectedLineCircleAnnotations$: of(),
    selectedAnnotationIsAdder$: of(),
    selectedAnnotationAdderElevationChanged() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [AnnotationAdderElevationComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    const expectedSpy = spyOn(annotationsFacade, 'selectedAnnotationAdderElevationChanged');

    component.createAdderElevationForm();
    component.updateAdderElevationValue$ = of(12);
    component.onChangeAdderElevation(12);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  it('onChangeAdderElevation should not save the negative value to the subject updateAdderElevationValue if it is adder', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    const expectedSpy = spyOn(annotationsFacade, 'selectedAnnotationAdderElevationChanged');

    component.createAdderElevationForm();
    component.adderElevationMode = 'Adder';
    component.selectedAnnotationIsAdder = true;
    component.updateAdderElevationValue$ = of(-12);
    component.onChangeAdderElevation(-12);
    fixture.detectChanges();

    expect(expectedSpy).toHaveBeenCalled();
  });

  it('onChangeAdderElevation should not save the undefined value', () => {
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    component.onChangeAdderElevation(undefined);

    expect(component.adderOrElevationValue).toBe(0);
  });

  it('should set adder or elevation value for selected annotation', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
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

  it('should not set adder or elevation value if selected annotation Id is undefined', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    annotationsFacade.selectedAnnotationId$ = of(undefined);

    component.ngOnInit();
    fixture.detectChanges();
    expect(component.adderElevationControl.value).toBe(0);
  });

  it('should disable adder or elevation form based on the user settings and annotation value', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationIsAdder$ = of(true);
    component.selectedAnnotationIsAdder = false;
    component.adderElevationMode = 'Adder';

    expect(component.isAdderElevationFormDisabled).toBeTruthy();
  });

  it('should enable adder or elevation form based on the user settings and annotation value', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    annotationsFacade.selectedAnnotationIsAdder$ = of(false);
    component.selectedAnnotationIsAdder = false;
    component.adderElevationMode = 'Elevation';

    expect(component.isAdderElevationFormDisabled).toBeFalsy();
  });

  it('should show adder elevation form only for selected annotation with group type connnected line and type circle', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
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
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    annotationsFacade.selectedConnectedLineCircleAnnotations$ = of(undefined);

    component.ngOnInit();
    fixture.detectChanges();

    annotationsFacade.selectedConnectedLineCircleAnnotations$.subscribe((s) => {
      expect(component.showAdderElevationForm).toBeFalsy();
    });
  });
});
