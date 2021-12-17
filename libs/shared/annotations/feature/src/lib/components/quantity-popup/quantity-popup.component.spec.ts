import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { QuantityPopupComponent } from './quantity-popup.component';

describe('QuantityPopupComponent', () => {
  let component: QuantityPopupComponent;
  let fixture: ComponentFixture<QuantityPopupComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule, ReactiveFormsModule
      ],
      declarations: [QuantityPopupComponent],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useFactory: () => formBuilder },
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(QuantityPopupComponent);
    component = fixture.componentInstance;
    component.quantityForm = formBuilder.group({
      quantity: [0, Validators.required],
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should call createQuantityForm', () => {
      spyOn(component, 'createQuantityForm').and.callThrough();
      component.ngOnChanges()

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
});
