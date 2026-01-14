import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ModusWcTextareaComponent } from './textarea.component';

describe('ModusWcTextareaComponent', () => {
  let component: ModusWcTextareaComponent;
  let fixture: ComponentFixture<ModusWcTextareaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcTextareaComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcTextareaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should implement ControlValueAccessor', () => {
    component.writeValue('test');
    expect(component.internalValue()).toBe('test');
  });
});
