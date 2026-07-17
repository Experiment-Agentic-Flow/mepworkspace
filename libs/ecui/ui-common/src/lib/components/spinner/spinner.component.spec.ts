import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { SpinnerComponent } from './spinner.component';

describe('SpinnerComponent', () => {
  let component: SpinnerComponent;
  let fixture: ComponentFixture<SpinnerComponent>;

  const createComponent = () => {
    fixture = TestBed.createComponent(SpinnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [SpinnerComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      createComponent();
      expect(component).toBeTruthy();
    });
  });

  describe('loading input', () => {
    it('should default loading to false when component is initialized', () => {
      createComponent();
      expect(component.loading).toBe(false);
      expect(fixture.debugElement.query(By.css('.container'))).toBeNull();
    });

    it('should not render spinner container when loading is false', () => {
      createComponent();
      expect(fixture.debugElement.query(By.css('.container'))).toBeNull();
      expect(fixture.debugElement.query(By.css('.spinner-container'))).toBeNull();
      expect(fixture.debugElement.query(By.css('.spinner'))).toBeNull();
    });

    it('should render spinner container with inner spinner elements when loading is true', () => {
      createComponent();
      component.loading = true;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('.container'))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('.spinner-container'))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('.spinner'))).not.toBeNull();
    });

    it('should hide spinner container when loading changes from true to false', () => {
      createComponent();
      component.loading = true;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('.container'))).not.toBeNull();
      component.loading = false;
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.css('.container'))).toBeNull();
      expect(fixture.debugElement.query(By.css('.spinner'))).toBeNull();
    });
  });
});
