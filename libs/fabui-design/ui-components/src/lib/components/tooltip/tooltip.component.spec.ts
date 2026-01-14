import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcTooltipComponent } from './tooltip.component';

describe('ModusWcTooltipComponent', () => {
  let component: ModusWcTooltipComponent;
  let fixture: ComponentFixture<ModusWcTooltipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcTooltipComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcTooltipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default position top', () => {
    expect(component.position()).toBe('top');
  });

  it('should have default disabled false', () => {
    expect(component.disabled()).toBe(false);
  });

  it('should show tooltip on mouseenter', () => {
    fixture.componentRef.setInput('text', 'Test tooltip');
    fixture.detectChanges();
    
    component.showTooltip();
    expect(component.isVisible).toBe(true);
  });

  it('should hide tooltip on mouseleave', () => {
    component.isVisible = true;
    component.hideTooltip();
    expect(component.isVisible).toBe(false);
  });

  it('should not show tooltip when disabled', () => {
    fixture.componentRef.setInput('text', 'Test tooltip');
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    
    component.showTooltip();
    expect(component.isVisible).toBe(false);
  });
});
