import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ModusWcRadioComponent } from './radio.component';

describe('ModusWcRadioComponent', () => {
  let component: ModusWcRadioComponent;
  let fixture: ComponentFixture<ModusWcRadioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcRadioComponent, ReactiveFormsModule]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcRadioComponent);
    component = fixture.componentInstance;
    component.value.set('test-value');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle on click', () => {
    expect(component.internalChecked()).toBe(false);
    const label = fixture.nativeElement.querySelector('.modus-radio');
    label.click();
    expect(component.internalChecked()).toBe(true);
  });
});
