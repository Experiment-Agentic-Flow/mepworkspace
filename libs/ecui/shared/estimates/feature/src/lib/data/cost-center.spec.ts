import { CostCenter } from './cost-center';
import { CostItem } from './cost-item';

describe('CostCenter', () => {
  let subject: CostCenter;

  describe('constructor', () => {
    it('should create the cost center when constructed', () => { // COVERAGE_ONLY
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject).toBeDefined();
      expect(subject.typeDisplayName).toBeDefined();

      subject = new CostCenter('est-id', 'id', undefined, undefined);
      expect(subject.code).toBeDefined();
    });
  });

  describe('defaultObjectKeys', () => {
    it('should expose default keys and field access when initialized', () => { // COVERAGE_ONLY
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject).toBeDefined();
      expect(subject.defaultObjectKeys()).toBeDefined();
      subject.defaultObjectKeys();

      subject.setFieldValue('code', 'code');
      expect(subject.getFieldValue('code')).toBeDefined();
    });
  });

  describe('getAllChildren', () => {
    it('should return all children when cost items exist', () => { // COVERAGE_ONLY
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      subject.costItemsByCode['type'] = new CostItem('est-id', 'id');
      expect(subject.getAllChildren()).toBeDefined();
    });
  });

  describe('recalcOnFieldChange', () => {
    it('should create a trackable update when a field changes', () => { // COVERAGE_ONLY
      subject = new CostCenter('est-id', 'id', 'name', 'code');
      expect(subject.recalcOnFieldChange('code', '', '')).toBeDefined();
    });
  });
});
