import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcSkeletonComponent } from './skeleton.component';

describe('ModusWcSkeletonComponent', () => {
  let component: ModusWcSkeletonComponent;
  let fixture: ComponentFixture<ModusWcSkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcSkeletonComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcSkeletonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should render a skeleton element', () => {
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton).toBeTruthy();
    });
  });

  describe('Shape Variants', () => {
    it('should apply rectangle shape by default', () => {
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.classList.contains('modus-skeleton--rectangle')).toBe(true);
    });

    it('should apply circle shape when specified', () => {
      fixture.componentRef.setInput('shape', 'circle');
      fixture.detectChanges();
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.classList.contains('modus-skeleton--circle')).toBe(true);
    });
  });

  describe('Sizing', () => {
    it('should apply default height', () => {
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.style.height).toBe('var(--modus-wc-line-height-md, 1rem)');
    });

    it('should apply default width', () => {
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.style.width).toBe('100%');
    });

    it('should apply custom height', () => {
      fixture.componentRef.setInput('height', '50px');
      fixture.detectChanges();
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.style.height).toBe('50px');
    });

    it('should apply custom width', () => {
      fixture.componentRef.setInput('width', '200px');
      fixture.detectChanges();
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.style.width).toBe('200px');
    });
  });

  describe('Custom Class', () => {
    it('should apply custom class when provided', () => {
      fixture.componentRef.setInput('customClass', 'my-custom-class');
      fixture.detectChanges();
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.classList.contains('my-custom-class')).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should set aria-label when provided', () => {
      fixture.componentRef.setInput('ariaLabel', 'Loading content');
      fixture.detectChanges();
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.getAttribute('aria-label')).toBe('Loading content');
      expect(skeleton.getAttribute('aria-hidden')).toBeNull();
    });

    it('should set aria-hidden when no aria-label', () => {
      fixture.componentRef.setInput('ariaLabel', '');
      fixture.detectChanges();
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
    });

    it('should have role="img"', () => {
      const skeleton = fixture.nativeElement.querySelector('.modus-skeleton');
      expect(skeleton.getAttribute('role')).toBe('img');
    });
  });
});
