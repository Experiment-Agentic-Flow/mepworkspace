import { TestBed } from '@angular/core/testing';
import { TagStandardsService, TagCategory, TagType, MODUS_SEMANTIC_COLORS } from './tag-standards.service';

describe('TagStandardsService', () => {
  let service: TagStandardsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TagStandardsService],
    });
    service = TestBed.inject(TagStandardsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Tag Type Mapping', () => {
    it('should return correct tag type for each category', () => {
      // Status, Priority, Department -> their own types
      expect(service.getTagTypeFromCategory(TagCategory.Status)).toBe(TagType.Status);
      expect(service.getTagTypeFromCategory(TagCategory.Priority)).toBe(TagType.Priority);
      expect(service.getTagTypeFromCategory(TagCategory.Department)).toBe(TagType.Department);

      // UserDefined categories
      expect(service.getTagTypeFromCategory(TagCategory.Skill)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.Location)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.Phase)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.Customer)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.Certification)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.WorkArea)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.DeliverySchedule)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.ProjectType)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.MaterialType)).toBe(TagType.UserDefined);
      expect(service.getTagTypeFromCategory(TagCategory.Custom)).toBe(TagType.UserDefined);

      // Count categories
      expect(service.getTagTypeFromCategory(TagCategory.Equipment)).toBe(TagType.Count);
      expect(service.getTagTypeFromCategory(TagCategory.Material)).toBe(TagType.Count);
      expect(service.getTagTypeFromCategory(TagCategory.Quality)).toBe(TagType.Count);

      // Scope category
      expect(service.getTagTypeFromCategory(TagCategory.Type)).toBe(TagType.Scope);
    });
  });

  describe('Modus Color Mapping', () => {
    it('should return correct semantic color for each hex value (case-insensitive)', () => {
      // Success
      const success = service.getModusColorFromHex('#1e8a44');
      expect(success?.modusProp).toBe('success');
      expect(success?.label).toBe('Success / Active');

      // Uppercase variant
      const successUppercase = service.getModusColorFromHex('#1E8A44');
      expect(successUppercase?.modusProp).toBe('success');

      // Primary
      const primary = service.getModusColorFromHex('#0063a3');
      expect(primary?.modusProp).toBe('primary');
      expect(primary?.token).toBe('--modus-wc-color-primary');

      // Secondary
      const secondary = service.getModusColorFromHex('#fbad26');
      expect(secondary?.modusProp).toBe('secondary');

      // Warning
      const warning = service.getModusColorFromHex('#e87722');
      expect(warning?.modusProp).toBe('warning');

      // Danger
      const danger = service.getModusColorFromHex('#da212c');
      expect(danger?.modusProp).toBe('danger');

      // Tertiary
      const tertiary = service.getModusColorFromHex('#6a6e79');
      expect(tertiary?.modusProp).toBe('tertiary');
    });

    it('should return undefined for invalid or unknown hex values', () => {
      expect(service.getModusColorFromHex('#ffffff')).toBeUndefined();
      expect(service.getModusColorFromHex('invalid')).toBeUndefined();
      expect(service.getModusColorFromHex('')).toBeUndefined();
    });
  });
});
