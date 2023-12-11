import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { QuantityPopupComponent } from './quantity-popup.component';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';

describe('QuantityPopupComponent', () => {
  let component: QuantityPopupComponent;
  let fixture: ComponentFixture<QuantityPopupComponent>;
  let stateService: StateService;
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    stateService = MockService(StateService);
    stateService.selectedDrawing$ = of(<any>{ scale: { drawingUoM: { abbreviation: 'mm' } } });
    await TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        MockModule(DxPopupModule)
      ],
      declarations: [QuantityPopupComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: StateService, useValue: stateService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuantityPopupComponent);
    component = fixture.componentInstance;
    component.quantityForm = formBuilder.group({
      quantity: [0, [Validators.required, Validators.min(0.25)]],
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('annotationLengthUom$ should emit abbreviation from selectedDrawingScale ', (done) => {
    component.annotationLengthUom$.subscribe((abbreviation) => {
      expect(abbreviation).toBe('mm');
      done();
    });
  });

  describe('ngOnChanges()', () => {
    it('should call createQuantityForm', () => {
      spyOn(component, 'createQuantityForm').and.callThrough();
      component.ngOnChanges();

      expect(component.createQuantityForm).toHaveBeenCalled();
    });
  });

  describe('onSubmit()', () => {
    it('should emit value of the input control', () => {
      spyOn(component.quantitySubmitted, 'emit');
      component.quantityForm.controls['quantity'].setValue(12);
      component.onSave();

      expect(component.quantitySubmitted.emit).toHaveBeenCalledWith(12);
    });

    it('should not emit, if value of the input control is empty', () => {
      spyOn(component.quantitySubmitted, 'emit');
      component.quantityForm.controls['quantity'].setValue('');
      component.onSave();

      expect(component.quantitySubmitted.emit).not.toHaveBeenCalled();
    });
  });

  describe('cancel()', () => {
    it('should emit quantityCanceled on cancel', () => {
      spyOn(component.quantityCanceled, 'emit');
      component.quantityForm.controls['quantity'].setValue(25);
      component.cancel();

      expect(component.quantityCanceled.emit).toHaveBeenCalledWith(25);
    });
  });

  describe('onShown()', () => {
    it('should get querySelector of input', () => {
      const mockParentEl = document.createElement('div');
      const mockEl = document.createElement('input');
      mockEl.className = 'dx-texteditor-input';
      mockEl.value = 'test';
      mockParentEl.appendChild(mockEl);
      const event = <any>{ component: { content: () => mockParentEl } };
      component.onShown(event);

      expect(component.onShown).toBeTruthy();
      expect(mockEl.value).toBe('test');
    });
  });
});
