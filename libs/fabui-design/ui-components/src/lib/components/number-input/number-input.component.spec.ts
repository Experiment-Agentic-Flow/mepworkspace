import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ModusWcNumberInputComponent } from './number-input.component';

describe('ModusWcNumberInputComponent', () => {
  let component: ModusWcNumberInputComponent;
  let fixture: ComponentFixture<ModusWcNumberInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcNumberInputComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcNumberInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should increment value', () => {
    component.writeValue(5);
    component.increment();
    expect(component.internalValue()).toBe(6);
  });

  it('should decrement value', () => {
    component.writeValue(5);
    component.decrement();
    expect(component.internalValue()).toBe(4);
  });
});
