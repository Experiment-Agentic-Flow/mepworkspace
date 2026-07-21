import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TagCategory, TagStandardsService, TagType } from '@hcworkspace/fabui/shared/tags/data-access';
import { TagBadgeComponent } from './tag-badge.component';

describe('TagBadgeComponent', () => {
  let component: TagBadgeComponent;
  let fixture: ComponentFixture<TagBadgeComponent>;
  let tagStandardsService: jest.Mocked<TagStandardsService>;

  beforeEach(async () => {
    const tagStandardsServiceMock = {
      getTagTypeFromCategory: jest.fn(),
      getModusColorFromHex: jest.fn(),
    } as jest.Mocked<TagStandardsService>;

    await TestBed.configureTestingModule({
      imports: [TagBadgeComponent],
      providers: [{ provide: TagStandardsService, useValue: tagStandardsServiceMock }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(TagBadgeComponent);
    component = fixture.componentInstance;
    tagStandardsService = TestBed.inject(TagStandardsService) as jest.Mocked<TagStandardsService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Status tag type', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('name', 'In Progress');
      fixture.componentRef.setInput('category', TagCategory.Status);
      fixture.componentRef.setInput('color', '#0E62FE');
      tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.Status);
      tagStandardsService.getModusColorFromHex.mockReturnValue({
        modusProp: 'primary',
        value: '#0E62FE',
        label: 'Primary',
        token: '--modus-wc-color-primary',
      });
      fixture.detectChanges();
    });

    it('should render modus-wc-badge for status tags', () => {
      const badge = fixture.nativeElement.querySelector('modus-wc-badge');
      expect(badge).toBeTruthy();
      expect(badge.textContent.trim()).toBe('In Progress');
    });

    it('should apply correct color', () => {
      const badge = fixture.nativeElement.querySelector('modus-wc-badge');
      expect(badge.color).toBe('primary');
    });
  });

  describe('Priority tag type', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('name', 'High');
      fixture.componentRef.setInput('category', TagCategory.Priority);
      fixture.componentRef.setInput('color', '#DA1E28');
      tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.Priority);
      tagStandardsService.getModusColorFromHex.mockReturnValue({
        modusProp: 'danger',
        value: '#DA1E28',
        label: 'Danger / Urgent',
        token: '--modus-wc-color-danger',
      });
      fixture.detectChanges();
    });

    it('should render modus-wc-badge for priority tags', () => {
      const badge = fixture.nativeElement.querySelector('modus-wc-badge');
      expect(badge).toBeTruthy();
      expect(badge.textContent.trim()).toBe('High');
    });

    it('should apply correct color', () => {
      const badge = fixture.nativeElement.querySelector('modus-wc-badge');
      expect(badge.color).toBe('danger');
    });
  });

  describe('Department tag type', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('name', 'Engineering');
      fixture.componentRef.setInput('category', TagCategory.Department);
      fixture.componentRef.setInput('color', '#8A3FFC');
      tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.Department);
      fixture.detectChanges();
    });

    it('should render department tag with custom styling', () => {
      const deptTag = fixture.nativeElement.querySelector('.department-tag');
      expect(deptTag).toBeTruthy();
      expect(deptTag.textContent.trim()).toContain('Engineering');
    });

    it('should render map marker icon', () => {
      const icon = fixture.nativeElement.querySelector('.department-tag .modus-icons');
      expect(icon).toBeTruthy();
      expect(icon.textContent.trim()).toBe('map_marker');
    });

    it('should apply custom color as CSS variable', () => {
      const deptTag = fixture.nativeElement.querySelector('.department-tag');
      expect(deptTag.style.getPropertyValue('--dept-color')).toBe('#8A3FFC');
    });
  });

  describe('Scope tag type', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('name', 'Phase 1');
      fixture.componentRef.setInput('category', TagCategory.Type);
      fixture.componentRef.setInput('color', '#0066CC');
      tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.Scope);
      fixture.detectChanges();
    });

    it('should render scope badge with custom styling', () => {
      const scopeBadge = fixture.nativeElement.querySelector('.scope-badge');
      expect(scopeBadge).toBeTruthy();
      expect(scopeBadge.textContent.trim()).toBe('Phase 1');
    });

    it('should apply border and text color', () => {
      const scopeBadge = fixture.nativeElement.querySelector('.scope-badge');
      // Check that the color styles are set (browser may use hex or rgb format)
      expect(scopeBadge.style.borderColor).toMatch(/(#0066cc|rgb\(0, 102, 204\))/);
      expect(scopeBadge.style.color).toMatch(/(#0066cc|rgb\(0, 102, 204\))/);
    });
  });

  describe('Count tag type', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('name', '5');
      fixture.componentRef.setInput('category', TagCategory.Quality);
      fixture.componentRef.setInput('color', '#28A745');
      tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.Count);
      tagStandardsService.getModusColorFromHex.mockReturnValue({
        modusProp: 'success',
        value: '#28A745',
        label: 'Success',
        token: '--modus-wc-color-success',
      });
      fixture.detectChanges();
    });

    it('should render modus-wc-badge with counter variant', () => {
      const badge = fixture.nativeElement.querySelector('modus-wc-badge');
      expect(badge).toBeTruthy();
      expect(badge.getAttribute('variant')).toBe('filled');
      expect(badge.textContent.trim()).toBe('5');
    });

    it('should apply correct color for count badges', () => {
      const badge = fixture.nativeElement.querySelector('modus-wc-badge');
      expect(badge.color).toBe('success');
    });
  });

  describe('Default color handling', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('name', 'Test');
      fixture.componentRef.setInput('category', TagCategory.Status);
      tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.Status);
      tagStandardsService.getModusColorFromHex.mockReturnValue(null);
      fixture.detectChanges();
    });

    it('should fallback to tertiary when color mapping returns null', () => {
      expect(component.modusColor()).toBe('tertiary');
    });

    it('should use default color #6a6e79 when color input not provided', () => {
      expect(component.color()).toBe('#6a6e79');
    });
  });

  describe('Default/Unknown tag type', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('name', 'Custom Tag');
      fixture.componentRef.setInput('category', 'Unknown' as TagCategory);
      fixture.componentRef.setInput('color', '#FF6B35');
      tagStandardsService.getTagTypeFromCategory.mockReturnValue('Unknown' as TagType);
      fixture.detectChanges();
    });

    it('should render default badge with counter variant', () => {
      const badge = fixture.nativeElement.querySelector('modus-wc-badge');
      expect(badge).toBeTruthy();
      expect(badge.getAttribute('variant')).toBe('filled');
      expect(badge.getAttribute('color')).toBe('tertiary');
      expect(badge.textContent.trim()).toBe('Custom Tag');
    });
  });

  describe('Computed signals', () => {
    it('should compute tag type from category', () => {
      fixture.componentRef.setInput('name', 'Test Tag');
      fixture.componentRef.setInput('category', TagCategory.Priority);
      tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.Priority);
      fixture.detectChanges();

      expect(tagStandardsService.getTagTypeFromCategory).toHaveBeenCalledWith(TagCategory.Priority);
      expect(component.tagType()).toBe(TagType.Priority);
    });

    it('should compute modus color from hex', () => {
      fixture.componentRef.setInput('name', 'Test');
      fixture.componentRef.setInput('category', TagCategory.Status);
      fixture.componentRef.setInput('color', '#FF0000');
      tagStandardsService.getTagTypeFromCategory.mockReturnValue(TagType.Status);
      tagStandardsService.getModusColorFromHex.mockReturnValue({
        modusProp: 'danger',
        value: '#FF0000',
        label: 'Danger',
        token: '--modus-wc-color-danger',
      });
      fixture.detectChanges();

      expect(tagStandardsService.getModusColorFromHex).toHaveBeenCalledWith('#FF0000');
      expect(component.modusColor()).toBe('danger');
    });
  });
});
