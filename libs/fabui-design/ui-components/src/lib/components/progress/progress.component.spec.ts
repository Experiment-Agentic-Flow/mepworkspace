import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcProgressComponent } from './progress.component';

describe('ModusWcProgressComponent', () => {
  let component: ModusWcProgressComponent;
  let fixture: ComponentFixture<ModusWcProgressComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcProgressComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcProgressComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate percentage correctly', () => {
    fixture.componentRef.setInput('value', 50);
    fixture.componentRef.setInput('maxValue', 100);
    fixture.detectChanges();
    expect(component.percentage()).toBe(50);
  });

  it('should handle indeterminate state', () => {
    fixture.componentRef.setInput('indeterminate', true);
    fixture.detectChanges();
    expect(component.indeterminate()).toBe(true);
    expect(component.displayText()).toBe('');
  });

  it('should display custom text when provided', () => {
    fixture.componentRef.setInput('text', 'Loading...');
    fixture.detectChanges();
    expect(component.displayText()).toBe('Loading...');
  });

  it('should display percentage when no text provided', () => {
    fixture.componentRef.setInput('value', 75);
    fixture.componentRef.setInput('maxValue', 100);
    fixture.detectChanges();
    expect(component.displayText()).toBe('75%');
  });
});
