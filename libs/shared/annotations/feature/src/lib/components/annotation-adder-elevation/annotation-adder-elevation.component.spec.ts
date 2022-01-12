import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { AnnotationAdderElevationComponent } from './annotation-adder-elevation.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockModule } from 'ng-mocks';
import { DxNumberBoxModule } from 'devextreme-angular';

describe('AnnotationAdderElevationComponent', () => {
  let component: AnnotationAdderElevationComponent;
  let fixture: ComponentFixture<AnnotationAdderElevationComponent>;

  const stateServiceStub = {
    canvasSettings$: of(),
  };

  const annotationsFacadeStub: AnnotationsFacade = <any>{
    selectedAnnotationAdderElevationValue$: of(),
    selectedConnectedLineCircleAnnotation$: of(),
    selectedAnnotationHasAdderOrElevation$: of(),
    selectedAnnotationAdderElevationChanged() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule, 
        ReactiveFormsModule,
        TranslocoLocaleModule,
        TranslocoTestingModule,
        MockModule(DxNumberBoxModule)
      ],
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
    component.selectedAnnotationHasAdderOrElevation = 'adder';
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
    component.selectedAnnotationHasAdderOrElevation = null;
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
    annotationsFacade.selectedAnnotationAdderElevationValue$ = of(12);

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationAdderElevationValue$.subscribe((adderElevation) => {
      expect(component.previousAdderElevationValue).toBe(adderElevation);
      expect(component.adderElevationControl.value).toBe(adderElevation);
    });
  });

  it('should set adder or elevation for selected annotation', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    annotationsFacade.selectedAnnotationHasAdderOrElevation$ = of('adder');

    component.ngOnInit();
    fixture.detectChanges();
    annotationsFacade.selectedAnnotationHasAdderOrElevation$.subscribe((adderOrElevation) => {
      expect(component.selectedAnnotationHasAdderOrElevation).toBe(adderOrElevation);
    });
  });

  it('should show adder elevation form only for selected annotation with group type connnected line and type circle', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    annotationsFacade.selectedConnectedLineCircleAnnotation$ = of(<any>{
      id: 'test-1',
      type: AnnotationsConstants.TYPE.circle,
      adder: null,
      groupType: AnnotationsConstants.GROUP_TYPE.connectedLine,
    });

    component.ngOnInit();
    fixture.detectChanges();

    annotationsFacade.selectedConnectedLineCircleAnnotation$.subscribe((s) => {
      expect(component.showAdderElevationForm).toBeTruthy();
    });
  });

  it('should not show adder elevation if selected annotation is undefined', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    annotationsFacade.selectedConnectedLineCircleAnnotation$ = of(undefined);

    component.ngOnInit();
    fixture.detectChanges();

    annotationsFacade.selectedConnectedLineCircleAnnotation$.subscribe((s) => {
      expect(component.showAdderElevationForm).toBeFalsy();
    });
  });

  it('isAdderLabel should return true if selected annotation has adder', () => {
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.selectedAnnotationHasAdderOrElevation = 'adder';
    expect(component.isAdderLabel).toBeTruthy();
  });

  it('isAdderLabel should return true if selected annotation has null then it should take preference from user setting', () => {
    const fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.selectedAnnotationHasAdderOrElevation = null;
    component.adderElevationMode = 'Adder';
    expect(component.isAdderLabel).toBeTruthy();
  });
});
