import { TestBed } from '@angular/core/testing';
import { MODUS_SEMANTIC_COLORS, TagCategory, TagStandardsService, TagType } from './tag-standards.service';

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
      expect(service.getTagTypeFromCategory(TagCategory.Status)).toBe(TagType.Status);
      expect(service.getTagTypeFromCategory(TagCategory.Priority)).toBe(TagType.Priority);
      expect(service.getTagTypeFromCategory(TagCategory.Department)).toBe(TagType.Department);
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
      expect(service.getTagTypeFromCategory(TagCategory.Equipment)).toBe(TagType.Count);
      expect(service.getTagTypeFromCategory(TagCategory.Material)).toBe(TagType.Count);
      expect(service.getTagTypeFromCategory(TagCategory.Quality)).toBe(TagType.Count);
      expect(service.getTagTypeFromCategory(TagCategory.Type)).toBe(TagType.Scope);
    });
  });

  describe('Modus Color Mapping', () => {
    it('should return correct semantic color for each hex value (case-insensitive)', () => {
      const success = service.getModusColorFromHex('#1e8a44');
      expect(success?.modusProp).toBe('success');
      expect(success?.label).toBe('Success / Active');

      const successUppercase = service.getModusColorFromHex('#1E8A44');
      expect(successUppercase?.modusProp).toBe('success');

      const primary = service.getModusColorFromHex('#0063a3');
      expect(primary?.modusProp).toBe('primary');
      expect(primary?.token).toBe('--modus-wc-color-primary');

      const secondary = service.getModusColorFromHex('#fbad26');
      expect(secondary?.modusProp).toBe('secondary');

      const warning = service.getModusColorFromHex('#e87722');
      expect(warning?.modusProp).toBe('warning');

      const danger = service.getModusColorFromHex('#da212c');
      expect(danger?.modusProp).toBe('danger');

      const tertiary = service.getModusColorFromHex('#6a6e79');
      expect(tertiary?.modusProp).toBe('tertiary');
    });

    it('should return undefined for invalid or unknown hex values', () => {
      expect(service.getModusColorFromHex('#ffffff')).toBeUndefined();
      expect(service.getModusColorFromHex('invalid')).toBeUndefined();
      expect(service.getModusColorFromHex('')).toBeUndefined();
    });

    it('should expose the semantic colors list', () => {
      expect(MODUS_SEMANTIC_COLORS.length).toBeGreaterThan(0);
    });
  });
});