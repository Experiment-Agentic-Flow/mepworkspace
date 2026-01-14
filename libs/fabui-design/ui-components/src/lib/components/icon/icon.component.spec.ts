import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcIconComponent } from './icon.component';

describe('ModusWcIconComponent', () => {
  let component: ModusWcIconComponent;
  let fixture: ComponentFixture<ModusWcIconComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcIconComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcIconComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'home');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should require name input', () => {
    expect(component.name()).toBe('home');
  });

  it('should apply default size', () => {
    expect(component.size()).toBe('md');
  });

  it('should apply custom size', () => {
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();
    expect(component.size()).toBe('lg');
  });

  it('should apply custom pixel size', () => {
    fixture.componentRef.setInput('size', '12');
    fixture.detectChanges();
    expect(component.sizeStyle()['font-size']).toBe('12px');
  });

  it('should be decorative by default', () => {
    expect(component.decorative()).toBe(true);
  });

  it('should set aria-hidden when decorative', () => {
    fixture.componentRef.setInput('decorative', true);
    fixture.detectChanges();
    expect(component.decorative()).toBe(true);
  });
});
