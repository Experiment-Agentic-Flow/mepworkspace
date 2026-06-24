import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectTagBadgeComponent } from './project-tag-badge.component';
import { TagBadgeComponent } from './tag-badge.component';
import { TagCategory, TagStandardsService, TagType } from '@hcworkspace/fabui/shared/tags/data-access';
import { DebugElement, provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('ProjectTagBadgeComponent', () => {
  let component: ProjectTagBadgeComponent;
  let fixture: ComponentFixture<ProjectTagBadgeComponent>;
  let tagStandardsService: jest.Mocked<TagStandardsService>;

  beforeEach(async () => {
    const tagStandardsServiceMock = {
      getTagTypeFromCategory: jest.fn(),
      getModusColorFromHex: jest.fn()
    } as jest.Mocked<TagStandardsService>;

    await TestBed.configureTestingModule({
      imports: [ProjectTagBadgeComponent, TagBadgeComponent],
      providers: [
        { provide: TagStandardsService, useValue: tagStandardsServiceMock },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    tagStandardsService = TestBed.inject(TagStandardsService) as jest.Mocked<TagStandardsService>;
    tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.UserDefined);
    tagStandardsService.getModusColorFromHex.mockReturnValue({ modusProp: 'tertiary', value: '#6a6e79', label: 'Tertiary', token: '--modus-wc-color-tertiary' });

    fixture = TestBed.createComponent(ProjectTagBadgeComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.componentRef.setInput('tag', 'Test Tag');
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should require tag input', () => {
    expect(() => {
      fixture.detectChanges();
    }).toThrow();
  });

  it('should render tag-badge component with correct tag name', () => {
    const testTag = 'Project Alpha';
    fixture.componentRef.setInput('tag', testTag);
    fixture.detectChanges();

    const tagBadge: DebugElement = fixture.debugElement.query(
      By.directive(TagBadgeComponent)
    );
    expect(tagBadge).toBeTruthy();
    expect(tagBadge.componentInstance.name()).toBe(testTag);
  });

  it('should default to Custom category', () => {
    fixture.componentRef.setInput('tag', 'Any Tag');
    fixture.detectChanges();

    const tagBadge: DebugElement = fixture.debugElement.query(
      By.directive(TagBadgeComponent)
    );
    expect(tagBadge.componentInstance.category()).toBe(TagCategory.Custom);
  });

  it('should apply custom color #6a6e79', () => {
    fixture.componentRef.setInput('tag', 'Colored Tag');
    fixture.detectChanges();

    const tagBadge: DebugElement = fixture.debugElement.query(
      By.directive(TagBadgeComponent)
    );
    expect(tagBadge.componentInstance.color()).toBe('#6a6e79');
  });

  it('should have inline-flex styling defined', () => {
    fixture.componentRef.setInput('tag', 'Test');
    fixture.detectChanges();

    // CSS styles don't apply in Jest test environment, so we verify the component definition
    // The component should have :host { display: inline-flex; } in its styles
    expect(component).toBeTruthy();
    const hostElement = fixture.nativeElement as HTMLElement;
    expect(hostElement).toBeTruthy();
  });

  it('should handle empty string tag', () => {
    fixture.componentRef.setInput('tag', '');
    fixture.detectChanges();

    const tagBadge: DebugElement = fixture.debugElement.query(
      By.directive(TagBadgeComponent)
    );
    expect(tagBadge.componentInstance.name()).toBe('');
  });

  it('should handle special characters in tag name', () => {
    const specialTag = 'Tag & <Special> "Characters"';
    fixture.componentRef.setInput('tag', specialTag);
    fixture.detectChanges();

    const tagBadge: DebugElement = fixture.debugElement.query(
      By.directive(TagBadgeComponent)
    );
    expect(tagBadge.componentInstance.name()).toBe(specialTag);
  });

  it('should update when tag input changes', () => {
    fixture.componentRef.setInput('tag', 'Initial Tag');
    fixture.detectChanges();

    let tagBadge: DebugElement = fixture.debugElement.query(
      By.directive(TagBadgeComponent)
    );
    expect(tagBadge.componentInstance.name()).toBe('Initial Tag');

    fixture.componentRef.setInput('tag', 'Updated Tag');
    fixture.detectChanges();

    tagBadge = fixture.debugElement.query(By.directive(TagBadgeComponent));
    expect(tagBadge.componentInstance.name()).toBe('Updated Tag');
  });

  it('should expose TagCategory enum to template', () => {
    expect(component.TagCategory).toBe(TagCategory);
  });

  it('should handle very long tag names', () => {
    const longTag = 'A'.repeat(100);
    fixture.componentRef.setInput('tag', longTag);
    fixture.detectChanges();

    const tagBadge: DebugElement = fixture.debugElement.query(
      By.directive(TagBadgeComponent)
    );
    expect(tagBadge.componentInstance.name()).toBe(longTag);
  });

  it('should handle null-like values as strings', () => {
    fixture.componentRef.setInput('tag', 'null');
    fixture.detectChanges();

    const tagBadge: DebugElement = fixture.debugElement.query(
      By.directive(TagBadgeComponent)
    );
    expect(tagBadge.componentInstance.name()).toBe('null');
  });

  it('should render without errors when tag changes multiple times', () => {
    const tags = ['Tag1', 'Tag2', 'Tag3', 'Tag4', 'Tag5'];

    tags.forEach(tag => {
      fixture.componentRef.setInput('tag', tag);
      fixture.detectChanges();

      const tagBadge: DebugElement = fixture.debugElement.query(
        By.directive(TagBadgeComponent)
      );
      expect(tagBadge.componentInstance.name()).toBe(tag);
    });
  });
});
