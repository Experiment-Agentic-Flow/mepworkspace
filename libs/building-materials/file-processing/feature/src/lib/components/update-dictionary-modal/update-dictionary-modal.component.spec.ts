import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdateDictionaryModalComponent } from './update-dictionary-modal.component';
import { CalculationChangesResponse, TargetField } from '@hcworkspace/building-materials/file-processing/model';
import { ComponentRef } from '@angular/core';

describe('UpdateDictionaryModalComponent', () => {
  let component: UpdateDictionaryModalComponent;
  let componentRef: ComponentRef<UpdateDictionaryModalComponent>;
  let fixture: ComponentFixture<UpdateDictionaryModalComponent>;

  const createEmptyChanges = (): CalculationChangesResponse => ({
    hasChanges: false,
    fileId: 'test-file-id',
    primaryKeyChanges: [],
    mappingChanges: [],
    calculationChanges: [],
  });

  const createChangesWithAllTypes = (): CalculationChangesResponse => ({
    hasChanges: true,
    fileId: 'test-file-id',
    primaryKeyChanges: [
      { previousPrimaryKeys: ['OldPK1', 'OldPK2'], newPrimaryKey: ['NewPK1', 'NewPK2'] },
    ],
    mappingChanges: [
      { sourceField: 'SourceA', previousTargetFields: ['OldTarget'], newTargetFields: ['NewTarget'] },
    ],
    calculationChanges: [
      { targetField: 'FieldA', previousFormula: 'OldFormula', newFormula: 'NewFormula' },
    ],
  });

  const createTargetFields = (): TargetField[] => [
    { name: 'RequiredField', dataType: 'string', required: true },
    { name: 'OptionalField', dataType: 'string', required: false },
    { name: 'OldPK1', dataType: 'string', required: true },
  ];

  beforeEach(async () => {
    jest.resetAllMocks();

    await TestBed.configureTestingModule({
      imports: [UpdateDictionaryModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateDictionaryModalComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
  });

  afterEach(() => jest.restoreAllMocks());

  describe('initial state', () => {
    it('should create', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component).toBeTruthy();
    });

    it('should have all sections expanded by default', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.pkExpanded()).toBe(true);
      expect(component.mappingExpanded()).toBe(true);
      expect(component.ruleExpanded()).toBe(true);
    });

    it('should have empty targetFields by default', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.targetFields()).toEqual([]);
    });
  });

  describe('hasPrimaryKeyChanges', () => {
    it('should return true when primaryKeyChanges has items', () => {
      componentRef.setInput('changes', createChangesWithAllTypes());
      fixture.detectChanges();

      expect(component.hasPrimaryKeyChanges()).toBe(true);
    });

    it('should return false when primaryKeyChanges is empty', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.hasPrimaryKeyChanges()).toBe(false);
    });
  });

  describe('hasMappingChanges', () => {
    it('should return true when mappingChanges has items', () => {
      componentRef.setInput('changes', createChangesWithAllTypes());
      fixture.detectChanges();

      expect(component.hasMappingChanges()).toBe(true);
    });

    it('should return false when mappingChanges is empty', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.hasMappingChanges()).toBe(false);
    });
  });

  describe('hasBusinessRuleChanges', () => {
    it('should return true when calculationChanges has items', () => {
      componentRef.setInput('changes', createChangesWithAllTypes());
      fixture.detectChanges();

      expect(component.hasBusinessRuleChanges()).toBe(true);
    });

    it('should return false when calculationChanges is empty', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.hasBusinessRuleChanges()).toBe(false);
    });
  });

  describe('mappingChangesCount', () => {
    it('should return the count when mappingChanges has items', () => {
      const changes: CalculationChangesResponse = {
        ...createEmptyChanges(),
        mappingChanges: [
          { sourceField: 'Source1', previousTargetFields: ['Old1'], newTargetFields: ['New1'] },
          { sourceField: 'Source2', previousTargetFields: ['Old2'], newTargetFields: ['New2'] },
          { sourceField: 'Source3', previousTargetFields: ['Old3'], newTargetFields: ['New3'] },
        ],
      };
      componentRef.setInput('changes', changes);
      fixture.detectChanges();

      expect(component.mappingChangesCount()).toBe(3);
    });

    it('should return 0 when mappingChanges is empty', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.mappingChangesCount()).toBe(0);
    });

    it('should return 0 when changes is undefined', () => {
      fixture.detectChanges();

      expect(component.mappingChangesCount()).toBe(0);
    });
  });

  describe('calculationChangesCount', () => {
    it('should return the count when calculationChanges has items', () => {
      const changes: CalculationChangesResponse = {
        ...createEmptyChanges(),
        calculationChanges: [
          { targetField: 'Field1', previousFormula: 'OldFormula1', newFormula: 'NewFormula1' },
          { targetField: 'Field2', previousFormula: 'OldFormula2', newFormula: 'NewFormula2' },
        ],
      };
      componentRef.setInput('changes', changes);
      fixture.detectChanges();

      expect(component.calculationChangesCount()).toBe(2);
    });

    it('should return 0 when calculationChanges is empty', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.calculationChangesCount()).toBe(0);
    });

    it('should return 0 when changes is undefined', () => {
      fixture.detectChanges();

      expect(component.calculationChangesCount()).toBe(0);
    });
  });

  describe('isRequired()', () => {
    it('should return true when fieldName is in required targetFields', () => {
      componentRef.setInput('changes', createEmptyChanges());
      componentRef.setInput('targetFields', createTargetFields());
      fixture.detectChanges();

      expect(component.isRequired('RequiredField')).toBe(true);
      expect(component.isRequired('OldPK1')).toBe(true);
    });

    it('should return false when fieldName is not required', () => {
      componentRef.setInput('changes', createEmptyChanges());
      componentRef.setInput('targetFields', createTargetFields());
      fixture.detectChanges();

      expect(component.isRequired('OptionalField')).toBe(false);
    });

    it('should return false when fieldName is not in targetFields', () => {
      componentRef.setInput('changes', createEmptyChanges());
      componentRef.setInput('targetFields', createTargetFields());
      fixture.detectChanges();

      expect(component.isRequired('NonExistentField')).toBe(false);
    });

    it('should return false when targetFields is empty', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.isRequired('AnyField')).toBe(false);
    });
  });

  describe('openModal()', () => {
    it('should call show() on the modal dialog element', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      const mockDialog = { show: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDialog as unknown as HTMLDialogElement);

      component.openModal();

      expect(document.querySelector).toHaveBeenCalledWith('#update-dictionary-modal');
      expect(mockDialog.show).toHaveBeenCalled();
    });

    it('should not throw when modal element is not found', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      jest.spyOn(document, 'querySelector').mockReturnValue(null);

      expect(() => component.openModal()).not.toThrow();
    });
  });

  describe('closeModal()', () => {
    it('should call close() on the modal dialog element', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      const mockDialog = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDialog as unknown as HTMLDialogElement);

      component.closeModal();

      expect(document.querySelector).toHaveBeenCalledWith('#update-dictionary-modal');
      expect(mockDialog.close).toHaveBeenCalled();
    });

    it('should not throw when modal element is not found', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      jest.spyOn(document, 'querySelector').mockReturnValue(null);

      expect(() => component.closeModal()).not.toThrow();
    });
  });

  describe('onConfirm()', () => {
    it('should close the modal and emit confirm event', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      const mockDialog = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDialog as unknown as HTMLDialogElement);
      const confirmSpy = jest.fn();
      component.confirm.subscribe(confirmSpy);

      component.onConfirm();

      expect(mockDialog.close).toHaveBeenCalled();
      expect(confirmSpy).toHaveBeenCalled();
    });
  });

  describe('onCancel()', () => {
    it('should close the modal without emitting confirm event', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      const mockDialog = { close: jest.fn() };
      jest.spyOn(document, 'querySelector').mockReturnValue(mockDialog as unknown as HTMLDialogElement);
      const confirmSpy = jest.fn();
      component.confirm.subscribe(confirmSpy);

      component.onCancel();

      expect(mockDialog.close).toHaveBeenCalled();
      expect(confirmSpy).not.toHaveBeenCalled();
    });
  });

  describe('section toggle behavior', () => {
    it('should toggle pkExpanded when section header is clicked', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.pkExpanded()).toBe(true);

      component.pkExpanded.set(false);

      expect(component.pkExpanded()).toBe(false);
    });

    it('should toggle mappingExpanded when section header is clicked', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.mappingExpanded()).toBe(true);

      component.mappingExpanded.set(false);

      expect(component.mappingExpanded()).toBe(false);
    });

    it('should toggle ruleExpanded when section header is clicked', () => {
      componentRef.setInput('changes', createEmptyChanges());
      fixture.detectChanges();

      expect(component.ruleExpanded()).toBe(true);

      component.ruleExpanded.set(false);

      expect(component.ruleExpanded()).toBe(false);
    });
  });
});
