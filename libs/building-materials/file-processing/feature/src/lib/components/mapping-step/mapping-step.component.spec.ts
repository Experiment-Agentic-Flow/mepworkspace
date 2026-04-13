import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import {
  IGNORE_TARGET_FIELD,
  MappingField,
  MappingOrigin,
  MappingStepStatus,
  SuggestedTargetField,
  TargetField,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { MappingStepComponent } from './mapping-step.component';

const AI_FIELD = 'AiField';
const DEFAULT_FIELD = 'DefaultField';

function makeRow(overrides?: Partial<MappingField>): MappingField {
  return {
    sourceField: 'Source',
    sampleValues: [],
    targetFields: [],
    ignored: false,
    origin: MappingOrigin.Manual,
    suggestedTargetFields: [],
    ...overrides,
  };
}

describe('MappingStepComponent', () => {
  let component: MappingStepComponent;
  let fixture: ComponentFixture<MappingStepComponent>;
  let fileMapping$: BehaviorSubject<any>;
  let targetFields$: BehaviorSubject<TargetField[]>;
  let suggestedTargetFields$: BehaviorSubject<SuggestedTargetField[]>;
  let mockFacade: Partial<FileProcessingFacade>;

  const mockActivatedRoute = {
    parent: {
      snapshot: {
        paramMap: { get: (key: string) => (key === 'fileId' ? 'sampleFileId' : null) },
      },
    },
  };

  beforeEach(async () => {
    fileMapping$ = new BehaviorSubject<any>(null);
    targetFields$ = new BehaviorSubject<TargetField[]>([]);
    suggestedTargetFields$ = new BehaviorSubject<SuggestedTargetField[]>([]);

    mockFacade = {
      fileMapping$: fileMapping$.asObservable(),
      targetFields$: targetFields$.asObservable(),
      suggestedTargetFields$: suggestedTargetFields$.asObservable(),
      getTargetFields: jest.fn(),
      getSuggestedTargetFields: jest.fn(),
      getFileMapping: jest.fn(),
      updateMappingStatusCounts: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [MappingStepComponent],
      providers: [
        { provide: FileProcessingFacade, useValue: mockFacade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MappingStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('should call getTargetFields', () => {
      expect(mockFacade.getTargetFields).toHaveBeenCalled();
    });

    it('should call getSuggestedTargetFields', () => {
      expect(mockFacade.getSuggestedTargetFields).toHaveBeenCalled();
    });

    it('should call getFileMapping with fileId from route', () => {
      expect(mockFacade.getFileMapping).toHaveBeenCalledWith('sampleFileId');
    });
  });

  describe('ngOnInit() when parent route has no fileId', () => {
    let noParentFacade: Partial<FileProcessingFacade>;

    beforeEach(async () => {
      noParentFacade = {
        fileMapping$: new BehaviorSubject<any>(null).asObservable(),
        targetFields$: new BehaviorSubject<TargetField[]>([]).asObservable(),
        suggestedTargetFields$: new BehaviorSubject<SuggestedTargetField[]>([]).asObservable(),
        getTargetFields: jest.fn(),
        getSuggestedTargetFields: jest.fn(),
        getFileMapping: jest.fn(),
        updateMappingStatusCounts: jest.fn(),
      };

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [MappingStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: noParentFacade },
          { provide: ActivatedRoute, useValue: { parent: null } },
        ],
      }).compileComponents();

      const f = TestBed.createComponent(MappingStepComponent);
      f.detectChanges();
    });

    it('should call getFileMapping with empty string when parent route has no fileId', () => {
      expect(noParentFacade.getFileMapping).toHaveBeenCalledWith('');
    });
  });

  describe('constructor effect', () => {
    it('should call updateMappingStatusCounts with initial zero counts on creation', () => {
      expect(mockFacade.updateMappingStatusCounts).toHaveBeenCalledWith({ mapped: 0, unmapped: 0, ignored: 0 });
    });
  });

  describe('mappingRows', () => {
    it('should default to empty array when fileMapping$ emits null', () => {
      expect(component.mappingRows()).toEqual([]);
    });

    it('should reflect mappings when fileMapping$ emits a value', () => {
      const mappings = [makeRow({ sourceField: 'Field1' })];

      fileMapping$.next({ fieldId: 'f1', mappings });
      fixture.detectChanges();

      expect(component.mappingRows()).toEqual(mappings);
    });
  });

  describe('targetFields computed', () => {
    it('should include only the ignore group and default group when there are no suggested fields', () => {
      targetFields$.next([{ name: DEFAULT_FIELD, required: false }]);
      fixture.detectChanges();

      const groups = component.targetFields();

      expect(groups).toHaveLength(2);
      expect(groups[0].items).toContain(IGNORE_TARGET_FIELD);
      expect(groups[1].items).toEqual([{ name: DEFAULT_FIELD, required: false }]);
    });

    it('should include a Suggested group when there are suggested fields', () => {
      suggestedTargetFields$.next([{ name: AI_FIELD, confidence: 0.9 }]);
      fixture.detectChanges();

      const groups = component.targetFields();

      expect(groups).toHaveLength(3);
      expect(groups[1].key).toBe('Suggested');
      expect(groups[1].items).toEqual([{ name: AI_FIELD, confidence: 0.9 }]);
    });
  });

  describe('statusCounts computed', () => {
    it('should return zero counts when mappingRows is empty', () => {
      expect(component.statusCounts()).toEqual({ mapped: 0, unmapped: 0, ignored: 0 });
    });

    it('should count mapped, unmapped, and ignored rows correctly', () => {
      component.mappingRows.set([
        makeRow({ targetFields: ['F1'] }),
        makeRow({ targetFields: [] }),
        makeRow({ ignored: true }),
        makeRow({ targetFields: [IGNORE_TARGET_FIELD.name] }),
      ]);

      expect(component.statusCounts()).toEqual({ mapped: 1, unmapped: 1, ignored: 2 });
    });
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

    it('should return Unmapped when targetFields is undefined', () => {
      expect(component.getStatus({ ignored: false, targetFields: undefined as any })).toBe(MappingStepStatus.Unmapped);
    });
  });

  describe('getConfidenceClass()', () => {
    it('should return "high" when confidence >= 0.75', () => {
      expect(component.getConfidenceClass(0.75)).toBe('high');
      expect(component.getConfidenceClass(1.0)).toBe('high');
    });

    it('should return "medium" when confidence >= 0.2 and < 0.75', () => {
      expect(component.getConfidenceClass(0.2)).toBe('medium');
      expect(component.getConfidenceClass(0.5)).toBe('medium');
    });

    it('should return "low" when confidence < 0.2', () => {
      expect(component.getConfidenceClass(0.19)).toBe('low');
      expect(component.getConfidenceClass(0)).toBe('low');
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

    it('should set origin to null when the last tag is removed', () => {
      component.mappingRows.set([makeRow({ targetFields: ['TagA'], origin: MappingOrigin.Dictionary })]);
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagA', event);

      expect(component.mappingRows()[0].targetFields).toEqual([]);
      expect(component.mappingRows()[0].origin).toBeNull();
    });

    it('should set origin to Manual when remaining fields after removal differ from original BE fields', () => {
      fileMapping$.next({
        fieldId: 'f1',
        mappings: [makeRow({ targetFields: ['TagA', 'TagC'], origin: MappingOrigin.Ai })],
      });
      fixture.detectChanges();
      component.mappingRows.set([makeRow({ targetFields: ['TagA', 'TagB', 'TagC'] })]);
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagC', event);

      expect(component.mappingRows()[0].targetFields).toEqual(['TagA', 'TagB']);
      expect(component.mappingRows()[0].origin).toBe(MappingOrigin.Manual);
    });

    it('should restore original origin when remaining fields match original BE fields after removing an extra tag', () => {
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: ['TagA'], origin: MappingOrigin.Ai })] });
      fixture.detectChanges();
      component.mappingRows.set([makeRow({ targetFields: ['TagA', 'ExtraTag'] })]);
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'ExtraTag', event);

      expect(component.mappingRows()[0].targetFields).toEqual(['TagA']);
      expect(component.mappingRows()[0].origin).toBe(MappingOrigin.Ai);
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

    it('should replace targetFields with an empty array and set origin to null', () => {
      component.mappingRows.set([makeRow({ targetFields: ['ExistingField'], origin: MappingOrigin.Dictionary })]);

      component.onTargetFieldsChanged(0, []);

      expect(component.mappingRows()[0].targetFields).toEqual([]);
      expect(component.mappingRows()[0].origin).toBeNull();
    });

    it('should set only IGNORE when IGNORE is selected from a non-ignored state', () => {
      component.mappingRows.set([makeRow({ targetFields: ['SomeField'] })]);

      component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name]);

      expect(component.mappingRows()[0].targetFields).toEqual([IGNORE_TARGET_FIELD.name]);
    });

    it('should strip IGNORE and keep other fields when adding more targets to an ignored row', () => {
      component.mappingRows.set([makeRow({ targetFields: [IGNORE_TARGET_FIELD.name] })]);

      component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name, 'NewField']);

      expect(component.mappingRows()[0].targetFields).toEqual(['NewField']);
    });

    describe('origin detection', () => {
      it('should set origin to Ai when new fields match original BE fields and original origin is Ai', () => {
        fileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fixture.detectChanges();
        component.mappingRows.set([makeRow()]);

        component.onTargetFieldsChanged(0, [AI_FIELD]);

        expect(component.mappingRows()[0].origin).toBe(MappingOrigin.Ai);
      });

      it('should set origin to Dictionary when new fields match original BE fields and original origin is Dictionary', () => {
        fileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [DEFAULT_FIELD], origin: MappingOrigin.Dictionary })],
        });
        fixture.detectChanges();
        component.mappingRows.set([makeRow()]);

        component.onTargetFieldsChanged(0, [DEFAULT_FIELD]);

        expect(component.mappingRows()[0].origin).toBe(MappingOrigin.Dictionary);
      });

      it('should set origin to Manual when new fields differ from original BE fields even if they exist in suggestions', () => {
        fileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fixture.detectChanges();
        component.mappingRows.set([makeRow()]);

        component.onTargetFieldsChanged(0, [DEFAULT_FIELD]);

        expect(component.mappingRows()[0].origin).toBe(MappingOrigin.Manual);
      });

      it('should set origin to Manual when new fields are a subset of original BE fields', () => {
        fileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD, DEFAULT_FIELD], origin: MappingOrigin.Ai })],
        });
        fixture.detectChanges();
        component.mappingRows.set([makeRow()]);

        component.onTargetFieldsChanged(0, [AI_FIELD]);

        expect(component.mappingRows()[0].origin).toBe(MappingOrigin.Manual);
      });

      it('should set origin to Manual when IGNORE field is selected', () => {
        fileMapping$.next({ fieldId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();
        component.mappingRows.set([makeRow()]);

        component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name]);

        expect(component.mappingRows()[0].origin).toBe(MappingOrigin.Manual);
      });

      it('should set origin to null when new target fields are empty', () => {
        fileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fixture.detectChanges();
        component.mappingRows.set([makeRow({ targetFields: [AI_FIELD] })]);

        component.onTargetFieldsChanged(0, []);

        expect(component.mappingRows()[0].origin).toBeNull();
      });

      it('should set origin to Manual when fileMapping has no row for the given index', () => {
        fileMapping$.next(null);
        fixture.detectChanges();
        component.mappingRows.set([makeRow()]);

        component.onTargetFieldsChanged(0, [AI_FIELD]);

        expect(component.mappingRows()[0].origin).toBe(MappingOrigin.Manual);
      });
    });
  });
});
