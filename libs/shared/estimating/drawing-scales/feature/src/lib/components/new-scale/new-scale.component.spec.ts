import { Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxButtonModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { NewScaleComponent } from './new-scale.component';

@Directive({
  selector: '[mepUniqueItemName]',
  standalone: false,
})
class UniqueItemNameStubDirective {
  @Input('mepUniqueItemName') originalName;
  @Input('sourceListToCompare') scales$;

  validate() {
    return true;
  }
}
describe('NewScaleComponent', () => {
  let component: NewScaleComponent;
  let fixture: ComponentFixture<NewScaleComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  const scalesFacadeStub = {
    scales$: of(),
  };

  const stateServiceStub = {
    region$: of(null),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        NgSelectModule,
        DxButtonModule,
        ReactiveFormsModule,
        FormsModule,
        TranslocoLocaleModule,
      ],
      declarations: [NewScaleComponent, UniqueItemNameStubDirective],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: ScalesFacade, useFactory: () => scalesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewScaleComponent);
    component = fixture.componentInstance;
    component.createScaleForm = formBuilder.group({
      name: ['', Validators.required],
      screenLength: ['', [Validators.required, Validators.min(0.001)]],
      screenLengthUoM: ['', Validators.required],
      drawingLength: ['', [Validators.required, Validators.min(0.001)]],
      drawingLengthUoM: ['', Validators.required],
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should subscribe scales on Init', () => {
      const scalesFacade = TestBed.inject(ScalesFacade);
      scalesFacade.scales$ = of([
        {
          id: '132557',
          name: '1/39 = 1',
          screenLength: 1,
          screenLengthUoM: 'Inches',
          drawingLength: 5,
          drawingUoM: null,
          category: 'Metric',
        },
      ]);

      const stateService = TestBed.inject(StateService);
      stateService.region$ = of('US');

      const fixture = TestBed.createComponent(NewScaleComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.scales$).toEqual(scalesFacade.scales$);
    });
  });

  it('should get screenLengths when region is UK', () => {
    const screenLengths = [];
    const stateService = TestBed.inject(StateService);
    stateService.region$ = of('UK');
    const fixture = TestBed.createComponent(NewScaleComponent);

    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.screenLengths$.subscribe((result) => screenLengths.push(result));
    expect(screenLengths.length).toEqual(1);
  });

  describe('onClose', () => {
    it('should call createScaleCanceled emit and submitted to be false', () => {
      const emitSpy = jest.spyOn(component.createScaleCanceled, 'emit');
      component.onClose();
      expect(component.submitted).toBeFalsy();
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onCreateScale', () => {
    it('should return if form is invalid on onCreateScale', () => {
      const scale: Scale = {
        id: '',
        name: 'Kevin',
        screenLength: 0,
        screenUnitType: '',
        drawingLength: 0,
        drawingUnitType: '',
      };

      component.createScaleForm.patchValue(scale);
      fixture.detectChanges();
      component.onCreateScale();
      expect(component.submitted).toBeTruthy();
      expect(component.createScaleForm.invalid).toEqual(true);
    });

    it('should emit createScaleSaved and submitted true if form is valid on onCreateScale', () => {
      const scale: Scale = <any>{
        name: 'Kevin',
        screenLength: 1.0,
        screenunitType: 'meters',
        drawingLength: 0.1,
        drawingUnitType: 'feet',
      };

      component.createScaleForm.patchValue(scale);
      jest.spyOn(component.createScaleForm, 'invalid', 'get').mockReturnValue(false);
      const emitSpy = jest.spyOn(component.createScaleSaved, 'emit');
      fixture.detectChanges();
      component.onCreateScale();
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('formControls', () => {
    it('should return createScaleForm control', () => {
      const control = component.createScaleForm.controls;
      component.formControls;
      expect(control).toBeTruthy();
    });
  });
});
