import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { FormLicenseBlockComponent } from './form-license-block.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('FormLicenseBlockComponent', () => {
  let component: FormLicenseBlockComponent;
  let fixture: ComponentFixture<FormLicenseBlockComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FormLicenseBlockComponent],
      imports: [ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormLicenseBlockComponent);
    component = fixture.componentInstance;
    component.formControl = new FormControl('');
    component.controlName = 'testControl';
    component.title = 'Test Title';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit minus event with controlName on onMinus', () => {
    jest.spyOn(component.minus, 'emit');
    component.onMinus();
    expect(component.minus.emit).toHaveBeenCalledWith('testControl');
  });

  it('should emit plus event with controlName on onPlus', () => {
    jest.spyOn(component.plus, 'emit');
    component.onPlus();
    expect(component.plus.emit).toHaveBeenCalledWith('testControl');
  });

  it('should display the title', async () => {
    const pElement = fixture.debugElement.query(By.css('.license-block-title')).nativeElement;
    expect(pElement.textContent).toBe('Test Title');
  });
});
