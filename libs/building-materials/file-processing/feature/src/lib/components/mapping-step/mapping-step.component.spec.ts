import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, EMPTY } from 'rxjs';
import {
  IGNORE_TARGET_FIELD,
  MappingField,
  MappingSource,
  MappingStepStatus,
  TargetField,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { MappingStepComponent } from './mapping-step.component';

const AI_FIELD = 'AiField';
const DEFAULT_FIELD = 'DefaultField';

const targetFields$ = new BehaviorSubject<TargetField[]>([]);

const mockFacade: Partial<FileProcessingFacade> = {
  fileMapping$: EMPTY,
  targetFields$: targetFields$.asObservable(),
  suggestedTargetFields$: EMPTY,
  getTargetFields: jest.fn(),
  getSuggestedTargetFields: jest.fn(),
  getFileMapping: jest.fn(),
};

function makeRow(overrides?: Partial<MappingField>): MappingField {
  return {
    sourceField: 'Source',
    sampleValues: [],
    targetFields: [],
    ignored: false,
    source: MappingSource.Manual,
    suggestedTargetFields: [],
    ...overrides,
  };
}

describe('MappingStepComponent', () => {
  let component: MappingStepComponent;
  let fixture: ComponentFixture<MappingStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MappingStepComponent],
      providers: [{ provide: FileProcessingFacade, useValue: mockFacade }],
    }).compileComponents();

    fixture = TestBed.createComponent(MappingStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getStatus()', () => {
    it('should return Unmapped when targetFields is empty and ignored is false', () => {
      expect(component.getStatus({ ignored: false, targetFields: [] })).toBe(MappingStepStatus.Unmapped);
    });

    it('should return Mapped when targetFields has values and ignored is false', () => {
      expect(component.getStatus({ ignored: false, targetFields: ['TargetField1'] })).toBe(MappingStepStatus.Mapped);
    });

    it('should return Ignored when ignored is true regardless of targetFields', () => {
      expect(component.getStatus({ ignored: true, targetFields: ['TargetField1'] })).toBe(MappingStepStatus.Ignored);
    });

    it('should return Ignored when targetFields includes IGNORE_TARGET_FIELD', () => {
      expect(component.getStatus({ ignored: false, targetFields: [IGNORE_TARGET_FIELD.name] })).toBe(
        MappingStepStatus.Ignored
      );
    });

    it('should return Ignored when both ignored is true and targetFields contains IGNORE_TARGET_FIELD', () => {
      expect(component.getStatus({ ignored: true, targetFields: [IGNORE_TARGET_FIELD.name] })).toBe(
        MappingStepStatus.Ignored
      );
    });

    it('should return Unmapped when targetFields is undefined', () => {
      expect(component.getStatus({ ignored: false, targetFields: undefined as any })).toBe(MappingStepStatus.Unmapped);
    });
  });

  describe('getConfidenceTier()', () => {
    it('should return "high" when confidence >= 0.9', () => {
      expect(component.getConfidenceTier(0.9)).toBe('high');
      expect(component.getConfidenceTier(1.0)).toBe('high');
    });

    it('should return "medium" when confidence is >= 0.1 and < 0.9', () => {
      expect(component.getConfidenceTier(0.5)).toBe('medium');
      expect(component.getConfidenceTier(0.1)).toBe('medium');
    });

    it('should return "low" when confidence < 0.1', () => {
      expect(component.getConfidenceTier(0.09)).toBe('low');
      expect(component.getConfidenceTier(0)).toBe('low');
    });
  });

  describe('removeTag()', () => {
    it('should remove the specified tag from the row', () => {
      component.mappingRows.set([makeRow({ targetFields: ['TagA', 'TagB', 'TagC'] })]);
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagB', event);

      expect(component.mappingRows()[0].targetFields).toEqual(['TagA', 'TagC']);
    });

    it('should call stopPropagation on the event', () => {
      component.mappingRows.set([makeRow({ targetFields: ['TagA'] })]);
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagA', event);

      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should leave targetFields unchanged when the tag does not exist', () => {
      component.mappingRows.set([makeRow({ targetFields: ['TagA', 'TagB'] })]);
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagC', event);

      expect(component.mappingRows()[0].targetFields).toEqual(['TagA', 'TagB']);
    });

    it('should result in an empty targetFields array when the only tag is removed', () => {
      component.mappingRows.set([makeRow({ targetFields: ['TagA'] })]);
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagA', event);

      expect(component.mappingRows()[0].targetFields).toEqual([]);
    });
  });

  describe('onTargetFieldsChanged()', () => {
    it('should update targetFields of the row at the given index', () => {
      component.mappingRows.set([makeRow(), makeRow()]);

      component.onTargetFieldsChanged(0, ['FieldX', 'FieldY']);

      expect(component.mappingRows()[0].targetFields).toEqual(['FieldX', 'FieldY']);
    });

    it('should not affect other rows when updating one row', () => {
      component.mappingRows.set([makeRow(), makeRow({ targetFields: ['Row1Field'] })]);

      component.onTargetFieldsChanged(0, ['OnlyForRow0']);

      expect(component.mappingRows()[1].targetFields).toEqual(['Row1Field']);
    });

    it('should replace targetFields with an empty array', () => {
      component.mappingRows.set([makeRow(), makeRow({ targetFields: ['ExistingField'] })]);

      component.onTargetFieldsChanged(1, []);

      expect(component.mappingRows()[1].targetFields).toEqual([]);
    });

    it('should set IGNORE only when IGNORE is selected from a normal state', () => {
      component.mappingRows.set([makeRow({ targetFields: ['SomeField'] })]);

      component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name]);

      expect(component.mappingRows()[0].targetFields).toEqual([IGNORE_TARGET_FIELD.name]);
    });

    it('should strip IGNORE and keep new fields when user adds more targets to an ignored row', () => {
      component.mappingRows.set([makeRow({ targetFields: [IGNORE_TARGET_FIELD.name] })]);

      component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name, 'NewField']);

      expect(component.mappingRows()[0].targetFields).toEqual(['NewField']);
    });

    describe('Mapped by rules', () => {
      beforeEach(() => {
        targetFields$.next([{ name: DEFAULT_FIELD, required: false }]);
        fixture.detectChanges();
      });

      it('should set source to Ai when all selected fields are AI-suggested', () => {
        component.mappingRows.set([makeRow({ suggestedTargetFields: [{ name: AI_FIELD, confidence: 0.9 }] })]);

        component.onTargetFieldsChanged(0, [AI_FIELD]);

        expect(component.mappingRows()[0].source).toBe(MappingSource.Ai);
      });

      it('should set source to Dictionary when all selected fields are default target fields', () => {
        component.mappingRows.set([makeRow({ suggestedTargetFields: [] })]);

        component.onTargetFieldsChanged(0, [DEFAULT_FIELD]);

        expect(component.mappingRows()[0].source).toBe(MappingSource.Dictionary);
      });

      it('should set source to Manual when selected fields mix AI and default', () => {
        component.mappingRows.set([makeRow({ suggestedTargetFields: [{ name: AI_FIELD, confidence: 0.9 }] })]);

        component.onTargetFieldsChanged(0, [AI_FIELD, DEFAULT_FIELD]);

        expect(component.mappingRows()[0].source).toBe(MappingSource.Manual);
      });

      it('should set source to Manual when IGNORE field is selected', () => {
        component.mappingRows.set([makeRow({ suggestedTargetFields: [{ name: AI_FIELD, confidence: 0.9 }] })]);

        component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name]);

        expect(component.mappingRows()[0].source).toBe(MappingSource.Manual);
      });

      it('should set source to null when targetFields is empty', () => {
        component.mappingRows.set([makeRow({ source: MappingSource.Ai })]);

        component.onTargetFieldsChanged(0, []);

        expect(component.mappingRows()[0].source).toBeNull();
      });
    });
  });
});
