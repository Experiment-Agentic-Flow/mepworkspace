import { CostCenter } from './cost-center';
import { CostItem } from './cost-item';
import { TypeId } from './TypeId';

describe('CostCenter', () => {
  let subject: CostCenter;

  beforeEach(() => {
    CostCenter.resetDefaults();
  });

  describe('constructor', () => {
    it('should create the cost center when constructed', () => {
      // COVERAGE_ONLY
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject).toBeDefined();
      expect(subject.typeDisplayName).toBeDefined();

      subject = new CostCenter('est-id', 'id', undefined, undefined);
      expect(subject.code).toBeDefined();
    });

    it('should set name and code when constructed with valid values', () => {
      subject = new CostCenter('est-id', 'id', 'My Center', 'MC01');
      expect(subject.name).toBe('My Center');
      expect(subject.code).toBe('MC01');
    });

    it('should set estimateId when constructed with an estimate id string', () => {
      subject = new CostCenter('estimate-123', 'center-1', 'Center', 'C01');
      expect(subject.estimateId).toBe('estimate-123');
      expect(subject.id).toBe('center-1');
    });

    it('should initialize costItemsByCode as an empty object when constructed', () => {
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject.costItemsByCode).toBeDefined();
      expect(Object.keys(subject.costItemsByCode).length).toBe(0);
    });

    it('should set name to empty string when name is undefined', () => {
      subject = new CostCenter('est-id', 'id', undefined, 'CODE');
      expect(subject.name).toBe('');
    });

    it('should assign typeId to CostCenter type id when constructed', () => {
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject.typeId).toBe(TypeId.CostCenter);
    });
  });

  describe('typeDisplayName', () => {
    it('should return Cost Center when typeDisplayName is accessed', () => {
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject.typeDisplayName).toBe('Cost Center');
    });
  });

  describe('defaultObjectKeys', () => {
    it('should expose default keys and field access when initialized', () => {
      // COVERAGE_ONLY
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject).toBeDefined();
      expect(subject.defaultObjectKeys()).toBeDefined();
      subject.defaultObjectKeys();

      subject.setFieldValue('code', 'code');
      expect(subject.getFieldValue('code')).toBeDefined();
    });

    it('should return array containing expected keys when called', () => {
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      const keys = subject.defaultObjectKeys();
      expect(Array.isArray(keys)).toBe(true);
      expect(keys).toContain('name');
      expect(keys).toContain('code');
      expect(keys).toContain('id');
      expect(keys).toContain('estimateId');
      expect(keys).toContain('order');
    });

    it('should return same keys on repeated calls when called multiple times', () => {
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      const firstCall = subject.defaultObjectKeys();
      const secondCall = subject.defaultObjectKeys();
      expect(firstCall).toEqual(secondCall);
    });
  });

  describe('setFieldValue and getFieldValue', () => {
    it('should update and return the new code value when setFieldValue is called for code', () => {
      subject = new CostCenter('est-id', 'id', 'name', 'original-code');
      subject.setFieldValue('code', 'updated-code');
      expect(subject.getFieldValue('code')).toBe('updated-code');
      expect(subject.code).toBe('updated-code');
    });

    it('should update and return the new name value when setFieldValue is called for name', () => {
      subject = new CostCenter('est-id', 'id', 'original-name', 'code');
      subject.setFieldValue('name', 'new-name');
      expect(subject.getFieldValue('name')).toBe('new-name');
      expect(subject.name).toBe('new-name');
    });
  });

  describe('getAllChildren', () => {
    it('should return all children when cost items exist', () => {
      // COVERAGE_ONLY
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      subject.costItemsByCode['type'] = new CostItem('est-id', 'id');
      expect(subject.getAllChildren()).toBeDefined();
    });

    it('should return empty array when no cost items exist', () => {
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      const children = subject.getAllChildren();
      expect(Array.isArray(children)).toBe(true);
      expect(children.length).toBe(0);
    });

    it('should return all cost items as array when multiple items exist', () => {
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      const item1 = new CostItem('est-id', 'item-1');
      const item2 = new CostItem('est-id', 'item-2');
      subject.costItemsByCode['type1'] = item1;
      subject.costItemsByCode['type2'] = item2;
      const children = subject.getAllChildren();
      expect(children.length).toBe(2);
      expect(children).toContain(item1);
      expect(children).toContain(item2);
    });
  });

  describe('recalcOnFieldChange', () => {
    it('should create a trackable update when a field changes', () => {
      // COVERAGE_ONLY
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject.recalcOnFieldChange('code', '', '')).toBeDefined();
    });

    it('should return a defined TrackableChangeUpdate when recalcOnFieldChange is called', () => {
      subject = new CostCenter('est-id', 'center-id', 'name', 'code');
      const result = subject.recalcOnFieldChange('name', 'old-name', 'new-name');
      expect(result).toBeDefined();
      expect(result.fromValues).toBeDefined();
      expect(result.toValues).toBeDefined();
    });
  });
});
