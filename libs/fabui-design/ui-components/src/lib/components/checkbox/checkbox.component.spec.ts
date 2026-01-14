import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ModusWcCheckboxComponent } from './checkbox.component';

describe('ModusWcCheckboxComponent', () => {
  let component: ModusWcCheckboxComponent;
  let fixture: ComponentFixture<ModusWcCheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcCheckboxComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcCheckboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle on click', () => {
    expect(component.internalChecked()).toBe(false);
    const label = fixture.nativeElement.querySelector('.modus-checkbox');
    label.click();
    expect(component.internalChecked()).toBe(true);
  });
});
