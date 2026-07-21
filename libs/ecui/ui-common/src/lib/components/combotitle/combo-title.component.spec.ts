import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ComboTitleComponent } from './combo-title.component';

describe(ComboTitleComponent.name, () => {
  let component: ComboTitleComponent;
  let fixture: ComponentFixture<ComboTitleComponent>;

  const createComponent = () => {
    fixture = TestBed.createComponent(ComboTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [ComboTitleComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create the component when initialized with default inputs', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('canSearch', () => {
    it('should return true when caps defaults to Search', () => {
      createComponent();
      // Default caps is ComboTitleCaps.Search (2)
      expect(component.canSearch).toBe(true);
    });

    it('should return false when caps is set to Read only', () => {
      createComponent();
      component.caps = 0; // ComboTitleCaps.Read
      expect(component.canSearch).toBe(false);
    });

    it('should return false when caps is set to Write only', () => {
      createComponent();
      component.caps = 1; // ComboTitleCaps.Write
      expect(component.canSearch).toBe(false);
    });

    it('should return true when caps includes both Write and Search flags', () => {
      createComponent();
      component.caps = 3; // ComboTitleCaps.Write | ComboTitleCaps.Search
      expect(component.canSearch).toBe(true);
    });
  });

  describe('canWrite', () => {
    it('should return false when caps defaults to Search', () => {
      createComponent();
      // Default caps is ComboTitleCaps.Search (2) which does not include Write
      expect(component.canWrite).toBe(false);
    });

    it('should return true when caps includes Write flag', () => {
      createComponent();
      component.caps = 1; // ComboTitleCaps.Write
      expect(component.canWrite).toBe(true);
    });

    it('should return false when caps is set to Read only', () => {
      createComponent();
      component.caps = 0; // ComboTitleCaps.Read
      expect(component.canWrite).toBe(false);
    });

    it('should return true when caps includes both Write and Search flags', () => {
      createComponent();
      component.caps = 3; // ComboTitleCaps.Write | ComboTitleCaps.Search
      expect(component.canWrite).toBe(true);
    });
  });

  describe('title rendering', () => {
    it('should display the title text when canWrite is false and title is provided', () => {
      createComponent();
      component.title = 'Test Title';
      fixture.detectChanges();
      const titleSpan = fixture.debugElement.query(By.css('#title-header-text span'));
      expect(titleSpan.nativeElement.textContent.trim()).toBe('Test Title');
    });

    it('should not render the title span when canWrite is true', () => {
      createComponent();
      component.caps = 1; // ComboTitleCaps.Write
      component.title = 'Test Title';
      fixture.detectChanges();
      const titleSpan = fixture.debugElement.query(By.css('#title-header-text span'));
      expect(titleSpan).toBeNull();
    });

    it('should not render the title span when title is falsy', () => {
      createComponent();
      component.title = '';
      fixture.detectChanges();
      const titleSpan = fixture.debugElement.query(By.css('#title-header-text span'));
      expect(titleSpan).toBeNull();
    });
  });

  describe('CSS class binding for isEstimatePage', () => {
    it('should apply header-alignment class when isEstimatePage is true', () => {
      createComponent();
      component.isEstimatePage = true;
      fixture.detectChanges();
      const container = fixture.debugElement.query(By.css('.flexColumnContainer'));
      expect(container.classes['header-alignment']).toBeTruthy();
    });

    it('should apply project-header class when isEstimatePage is false', () => {
      createComponent();
      // isEstimatePage defaults to false
      const container = fixture.debugElement.query(By.css('.flexColumnContainer'));
      expect(container.classes['project-header']).toBeTruthy();
    });
  });
});
