import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcChipComponent } from './chip.component';

describe('ModusWcChipComponent', () => {
  let component: ModusWcChipComponent;
  let fixture: ComponentFixture<ModusWcChipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcChipComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcChipComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default values', () => {
    expect(component.showRemove()).toBe(false);
    expect(component.size()).toBe('md');
    expect(component.variant()).toBe('filled');
    expect(component.shape()).toBe('rounded');
    expect(component.active()).toBe(false);
  });

  it('should emit chipClose event when remove button is clicked', () => {
    fixture.componentRef.setInput('showRemove', true);
    fixture.componentRef.setInput('label', 'Test Chip');
    fixture.detectChanges();
    
    const spy = jest.spyOn(component.chipClose, 'emit');
    
    const clickEvent = new MouseEvent('click');
    component.onRemoveClick(clickEvent);
    
    expect(spy).toHaveBeenCalled();
  });

  it('should apply correct classes', () => {
    fixture.componentRef.setInput('label', 'Test');
    fixture.componentRef.setInput('variant', 'outlined');
    fixture.componentRef.setInput('shape', 'circle');
    fixture.componentRef.setInput('size', 'sm');
    fixture.componentRef.setInput('active', true);
    fixture.detectChanges();
    
    const classes = component.chipClasses();
    expect(classes).toContain('modus-chip--outlined');
    expect(classes).toContain('modus-chip--circle');
    expect(classes).toContain('modus-chip--sm');
    expect(classes).toContain('modus-chip--active');
  });
});
