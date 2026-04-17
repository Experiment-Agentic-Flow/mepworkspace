import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import {
  FileMappingResponse,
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
  let originalFileMapping$: BehaviorSubject<FileMappingResponse | null>;
  let fileMapping$: BehaviorSubject<FileMappingResponse | null>;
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
    originalFileMapping$ = new BehaviorSubject<FileMappingResponse | null>(null);
    fileMapping$ = new BehaviorSubject<FileMappingResponse | null>(null);
    targetFields$ = new BehaviorSubject<TargetField[]>([]);
    suggestedTargetFields$ = new BehaviorSubject<SuggestedTargetField[]>([]);

    mockFacade = {
      originalFileMapping$: originalFileMapping$.asObservable(),
      fileMapping$: fileMapping$.asObservable(),
      targetFields$: targetFields$.asObservable(),
      suggestedTargetFields$: suggestedTargetFields$.asObservable(),
      getTargetFields: jest.fn(),
      getSuggestedTargetFields: jest.fn(),
      getFileMapping: jest.fn(),
      updateMappingRow: jest.fn(),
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
        originalFileMapping$: new BehaviorSubject<FileMappingResponse | null>(null).asObservable(),
        fileMapping$: new BehaviorSubject<FileMappingResponse | null>(null).asObservable(),
        targetFields$: new BehaviorSubject<TargetField[]>([]).asObservable(),
        suggestedTargetFields$: new BehaviorSubject<SuggestedTargetField[]>([]).asObservable(),
        getTargetFields: jest.fn(),
        getSuggestedTargetFields: jest.fn(),
        getFileMapping: jest.fn(),
        updateMappingRow: jest.fn(),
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
    it('should dispatch updateMappingRow with the specified tag removed', () => {
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: ['TagA', 'TagB', 'TagC'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagB', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['TagA', 'TagC'] })
      );
    });

    it('should call stopPropagation on the event', () => {
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: ['TagA'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagA', event);

      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should dispatch updateMappingRow with unchanged targetFields when the tag does not exist', () => {
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: ['TagA', 'TagB'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagC', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['TagA', 'TagB'] })
      );
    });

    it('should dispatch updateMappingRow with empty targetFields and null origin when the last tag is removed', () => {
      fileMapping$.next({
        fieldId: 'f1',
        mappings: [makeRow({ targetFields: ['TagA'], origin: MappingOrigin.Dictionary })],
      });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagA', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, { targetFields: [], origin: null });
    });

    it('should dispatch updateMappingRow with Manual origin when remaining fields differ from original BE fields', () => {
      originalFileMapping$.next({
        fieldId: 'f1',
        mappings: [makeRow({ targetFields: ['TagA', 'TagC'], origin: MappingOrigin.Ai })],
      });
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: ['TagA', 'TagB', 'TagC'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'TagC', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, {
        targetFields: ['TagA', 'TagB'],
        origin: MappingOrigin.Manual,
      });
    });

    it('should dispatch updateMappingRow restoring original origin when remaining fields match original BE fields', () => {
      originalFileMapping$.next({
        fieldId: 'f1',
        mappings: [makeRow({ targetFields: ['TagA'], origin: MappingOrigin.Ai })],
      });
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: ['TagA', 'ExtraTag'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag(0, 'ExtraTag', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, { targetFields: ['TagA'], origin: MappingOrigin.Ai });
    });
  });

  describe('onTargetFieldsChanged()', () => {
    it('should dispatch updateMappingRow with updated targetFields for the given row index', () => {
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow(), makeRow()] });
      fixture.detectChanges();

      component.onTargetFieldsChanged(0, ['FieldX', 'FieldY']);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['FieldX', 'FieldY'] })
      );
    });

    it('should dispatch updateMappingRow only for the specified row index', () => {
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow(), makeRow({ targetFields: ['Row1Field'] })] });
      fixture.detectChanges();

      component.onTargetFieldsChanged(0, ['OnlyForRow0']);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['OnlyForRow0'] })
      );
      expect(mockFacade.updateMappingRow).not.toHaveBeenCalledWith(1, expect.anything());
    });

    it('should dispatch updateMappingRow with empty targetFields and null origin', () => {
      fileMapping$.next({
        fieldId: 'f1',
        mappings: [makeRow({ targetFields: ['ExistingField'], origin: MappingOrigin.Dictionary })],
      });
      fixture.detectChanges();

      component.onTargetFieldsChanged(0, []);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, { targetFields: [], origin: null });
    });

    it('should dispatch updateMappingRow with only IGNORE when IGNORE is selected from a non-ignored state', () => {
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: ['SomeField'] })] });
      fixture.detectChanges();

      component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name]);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: [IGNORE_TARGET_FIELD.name] })
      );
    });

    it('should dispatch updateMappingRow stripping IGNORE when adding more targets to an ignored row', () => {
      fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: [IGNORE_TARGET_FIELD.name] })] });
      fixture.detectChanges();

      component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name, 'NewField']);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['NewField'] })
      );
    });

    describe('origin detection', () => {
      it('should dispatch updateMappingRow with Ai origin when new fields match original BE fields and original origin is Ai', () => {
        originalFileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fileMapping$.next({ fieldId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged(0, [AI_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Ai })
        );
      });

      it('should dispatch updateMappingRow with Dictionary origin when new fields match original BE fields and original origin is Dictionary', () => {
        originalFileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [DEFAULT_FIELD], origin: MappingOrigin.Dictionary })],
        });
        fileMapping$.next({ fieldId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged(0, [DEFAULT_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Dictionary })
        );
      });

      it('should dispatch updateMappingRow with Manual origin when new fields differ from original BE fields', () => {
        originalFileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fileMapping$.next({ fieldId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged(0, [DEFAULT_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Manual })
        );
      });

      it('should dispatch updateMappingRow with Manual origin when new fields are a subset of original BE fields', () => {
        originalFileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD, DEFAULT_FIELD], origin: MappingOrigin.Ai })],
        });
        fileMapping$.next({ fieldId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged(0, [AI_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Manual })
        );
      });

      it('should dispatch updateMappingRow with Manual origin when IGNORE field is selected', () => {
        originalFileMapping$.next({ fieldId: 'f1', mappings: [makeRow()] });
        fileMapping$.next({ fieldId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged(0, [IGNORE_TARGET_FIELD.name]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Manual })
        );
      });

      it('should dispatch updateMappingRow with null origin when new target fields are empty', () => {
        originalFileMapping$.next({
          fieldId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fileMapping$.next({ fieldId: 'f1', mappings: [makeRow({ targetFields: [AI_FIELD] })] });
        fixture.detectChanges();

        component.onTargetFieldsChanged(0, []);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, expect.objectContaining({ origin: null }));
      });

      it('should dispatch updateMappingRow with Manual origin when originalFileMapping has no row for the given index', () => {
        originalFileMapping$.next(null);
        fileMapping$.next({ fieldId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged(0, [AI_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Manual })
        );
      });
    });
  });
});
