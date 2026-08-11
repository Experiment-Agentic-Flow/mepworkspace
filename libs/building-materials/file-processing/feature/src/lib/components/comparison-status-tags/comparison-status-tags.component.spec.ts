import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  ComparisonProductStatus,
  GetComparisonResultsResponseSummary,
} from '@hcworkspace/building-materials/file-processing/model';
import { ComparisonStatusTagsComponent } from './comparison-status-tags.component';

describe('ComparisonStatusTagsComponent', () => {
  let component: ComparisonStatusTagsComponent;
  let fixture: ComponentFixture<ComparisonStatusTagsComponent>;

  const mockSummary: GetComparisonResultsResponseSummary = {
    totalProducts: 100,
    newProducts: 25,
    updatedProducts: 50,
    unchangedProducts: 25,
    criticalProducts: 10,
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [ComparisonStatusTagsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ComparisonStatusTagsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('summary', mockSummary);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('inputs', () => {
    it('should accept summary input', () => {
      expect(component.summary()).toEqual(mockSummary);
    });

    it('should have default isTotalFilterActive as false', () => {
      expect(component.isTotalFilterActive()).toBe(false);
    });

    it('should have default isNewFilterActive as false', () => {
      expect(component.isNewFilterActive()).toBe(false);
    });

    it('should have default isUpdatedFilterActive as false', () => {
      expect(component.isUpdatedFilterActive()).toBe(false);
    });

    it('should have default isUnchangedFilterActive as false', () => {
      expect(component.isUnchangedFilterActive()).toBe(false);
    });

    it('should accept isTotalFilterActive input', () => {
      fixture.componentRef.setInput('isTotalFilterActive', true);
      fixture.detectChanges();

      expect(component.isTotalFilterActive()).toBe(true);
    });

    it('should accept isNewFilterActive input', () => {
      fixture.componentRef.setInput('isNewFilterActive', true);
      fixture.detectChanges();

      expect(component.isNewFilterActive()).toBe(true);
    });

    it('should accept isUpdatedFilterActive input', () => {
      fixture.componentRef.setInput('isUpdatedFilterActive', true);
      fixture.detectChanges();

      expect(component.isUpdatedFilterActive()).toBe(true);
    });

    it('should accept isUnchangedFilterActive input', () => {
      fixture.componentRef.setInput('isUnchangedFilterActive', true);
      fixture.detectChanges();

      expect(component.isUnchangedFilterActive()).toBe(true);
    });

    it('should handle null summary', () => {
      fixture.componentRef.setInput('summary', null);
      fixture.detectChanges();

      expect(component.summary()).toBeNull();
    });
  });

  describe('onStatusClick()', () => {
    it('should emit statusFilterClick with New status', () => {
      const emitSpy = jest.fn();
      component.statusFilterClick.subscribe(emitSpy);

      component.onStatusClick(ComparisonProductStatus.New);

      expect(emitSpy).toHaveBeenCalledWith(ComparisonProductStatus.New);
    });

    it('should emit statusFilterClick with Updated status', () => {
      const emitSpy = jest.fn();
      component.statusFilterClick.subscribe(emitSpy);

      component.onStatusClick(ComparisonProductStatus.Updated);

      expect(emitSpy).toHaveBeenCalledWith(ComparisonProductStatus.Updated);
    });

    it('should emit statusFilterClick with Unchanged status', () => {
      const emitSpy = jest.fn();
      component.statusFilterClick.subscribe(emitSpy);

      component.onStatusClick(ComparisonProductStatus.Unchanged);

      expect(emitSpy).toHaveBeenCalledWith(ComparisonProductStatus.Unchanged);
    });
  });

  describe('onTotalClick()', () => {
    it('should emit totalFilterClick', () => {
      const emitSpy = jest.fn();
      component.totalFilterClick.subscribe(emitSpy);

      component.onTotalClick();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('template rendering', () => {
    it('should display total products count', () => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('Total: 100');
    });

    it('should display new products count', () => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('New: 25');
    });

    it('should display updated products count', () => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('Updated: 50');
    });

    it('should display unchanged products count', () => {
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('Unchanged: 25');
    });

    it('should add active class to total tag when isTotalFilterActive is true', () => {
      fixture.componentRef.setInput('isTotalFilterActive', true);
      fixture.detectChanges();

      const totalTag = fixture.nativeElement.querySelector('.total-tag');
      expect(totalTag.classList.contains('active')).toBe(true);
    });

    it('should add active class to new tag when isNewFilterActive is true', () => {
      fixture.componentRef.setInput('isNewFilterActive', true);
      fixture.detectChanges();

      const newTag = fixture.nativeElement.querySelector('.new-tag');
      expect(newTag.classList.contains('active')).toBe(true);
    });

    it('should add active class to updated tag when isUpdatedFilterActive is true', () => {
      fixture.componentRef.setInput('isUpdatedFilterActive', true);
      fixture.detectChanges();

      const updatedTag = fixture.nativeElement.querySelector('.updated-tag');
      expect(updatedTag.classList.contains('active')).toBe(true);
    });

    it('should add active class to unchanged tag when isUnchangedFilterActive is true', () => {
      fixture.componentRef.setInput('isUnchangedFilterActive', true);
      fixture.detectChanges();

      const unchangedTag = fixture.nativeElement.querySelector('.unchanged-tag');
      expect(unchangedTag.classList.contains('active')).toBe(true);
    });

    it('should emit statusFilterClick when new tag is clicked', () => {
      const emitSpy = jest.fn();
      component.statusFilterClick.subscribe(emitSpy);

      const newTag = fixture.nativeElement.querySelector('.new-tag');
      newTag.click();

      expect(emitSpy).toHaveBeenCalledWith(ComparisonProductStatus.New);
    });

    it('should emit totalFilterClick when total tag is clicked', () => {
      const emitSpy = jest.fn();
      component.totalFilterClick.subscribe(emitSpy);

      const totalTag = fixture.nativeElement.querySelector('.total-tag');
      totalTag.click();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('ComparisonProductStatus enum', () => {
    it('should expose ComparisonProductStatus for template use', () => {
      expect(component.ComparisonProductStatus).toBe(ComparisonProductStatus);
    });
  });
});
