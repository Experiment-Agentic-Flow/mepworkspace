import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcBadgeComponent } from './badge.component';

describe('ModusWcBadgeComponent', () => {
  let component: ModusWcBadgeComponent;
  let fixture: ComponentFixture<ModusWcBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcBadgeComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply default color', () => {
    expect(component.color()).toBe('primary');
  });

  it('should apply default size', () => {
    expect(component.size()).toBe('md');
  });

  it('should apply default variant', () => {
    expect(component.variant()).toBe('filled');
  });

  it('should apply custom color', () => {
    fixture.componentRef.setInput('color', 'secondary');
    fixture.detectChanges();
    expect(component.color()).toBe('secondary');
  });

  it('should apply custom size', () => {
    fixture.componentRef.setInput('size', 'small');
    fixture.detectChanges();
    expect(component.size()).toBe('small');
  });

  it('should apply custom variant', () => {
    fixture.componentRef.setInput('variant', 'counter');
    fixture.detectChanges();
    expect(component.variant()).toBe('counter');
  });
});
