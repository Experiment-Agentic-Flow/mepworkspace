import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcLoaderComponent } from './loader.component';

describe('ModusWcLoaderComponent', () => {
  let component: ModusWcLoaderComponent;
  let fixture: ComponentFixture<ModusWcLoaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcLoaderComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcLoaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default color primary', () => {
    expect(component.color()).toBe('primary');
  });

  it('should have default size md', () => {
    expect(component.size()).toBe('md');
  });

  it('should normalize size values', () => {
    fixture.componentRef.setInput('size', 'small');
    expect(component.normalizedSize()).toBe('sm');
    
    fixture.componentRef.setInput('size', 'medium');
    expect(component.normalizedSize()).toBe('md');
    
    fixture.componentRef.setInput('size', 'large');
    expect(component.normalizedSize()).toBe('lg');
  });

  it('should apply correct classes', () => {
    fixture.componentRef.setInput('color', 'success');
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();
    
    const classes = component.loaderClasses();
    expect(classes).toContain('modus-loader--success');
    expect(classes).toContain('modus-loader--lg');
  });
});
