import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ModusWcSwitchComponent } from './switch.component';

describe('ModusWcSwitchComponent', () => {
  let component: ModusWcSwitchComponent;
  let fixture: ComponentFixture<ModusWcSwitchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcSwitchComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcSwitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle on click', () => {
    expect(component.internalChecked()).toBe(false);
    const button = fixture.nativeElement.querySelector('.modus-switch');
    button.click();
    expect(component.internalChecked()).toBe(true);
  });

  it('should implement ControlValueAccessor', () => {
    component.writeValue(true);
    expect(component.internalChecked()).toBe(true);
  });
});
