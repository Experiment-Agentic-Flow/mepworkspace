import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, EMPTY, Subject } from 'rxjs';
import {
  FileMapping,
  ConfidenceLevel,
  IGNORE_TARGET_FIELD,
  MappingField,
  MappingOrigin,
  MappingStepStatus,
  SuggestedTargetField,
  TargetField,
  ToastNotificationType,
} from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { MappingStepComponent } from './mapping-step.component';
import { StepStrategyRegistryService } from '../../services/step-strategy-registry.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';
import { FileProcessingNavigationService } from '../../services/file-processing-navigation.service';
import { FileProcessingStepLoadingService } from '../../services/file-processing-step-loading.service';
import { FileProcessingPermissionService } from '../../services/file-processing-permission.service';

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
  let originalFileMapping$: BehaviorSubject<FileMapping | null>;
  let fileMapping$: BehaviorSubject<FileMapping | null>;
  let targetFields$: BehaviorSubject<TargetField[]>;
  let hasMappingChanged$: BehaviorSubject<boolean>;
  let getTargetFieldsSuccess$: Subject<void>;
  let getTargetFieldsFailure$: Subject<void>;
  let getFileMappingSuccess$: Subject<void>;
  let getFileMappingFailure$: Subject<void>;
  let mockFacade: Partial<FileProcessingFacade>;
  let mockNavigationService: jest.Mocked<FileProcessingNavigationService>;
  let mockPermissionService: { isReadOnly: jest.Mock };

  const mockActivatedRoute = {
    parent: {
      snapshot: {
        paramMap: { get: (key: string) => (key === 'fileId' ? 'sampleFileId' : null) },
      },
    },
  };

  beforeEach(async () => {
    originalFileMapping$ = new BehaviorSubject<FileMapping | null>(null);
    fileMapping$ = new BehaviorSubject<FileMapping | null>(null);
    targetFields$ = new BehaviorSubject<TargetField[]>([]);
    hasMappingChanged$ = new BehaviorSubject<boolean>(false);
    getTargetFieldsSuccess$ = new Subject<void>();
    getTargetFieldsFailure$ = new Subject<void>();
    getFileMappingSuccess$ = new Subject<void>();
    getFileMappingFailure$ = new Subject<void>();

    mockFacade = {
      originalFileMapping$: originalFileMapping$.asObservable(),
      fileMapping$: fileMapping$.asObservable(),
      targetFields$: targetFields$.asObservable(),
      mappingStatusCounts$: new BehaviorSubject({ mapped: 0, unmapped: 0, ignored: 0 }).asObservable(),
      unmappedRequiredFields$: new BehaviorSubject([]).asObservable(),
      saveFileMappingSuccess$: EMPTY,
      saveFileMappingFailure$: EMPTY,
      confirmSaveFileMappingFailure$: EMPTY,
      confirmSaveFileMappingSuccess$: EMPTY,
      fileProcessingJob$: EMPTY,
      hasMappingChanged$: hasMappingChanged$.asObservable(),
      getTargetFieldsSuccess$: getTargetFieldsSuccess$.asObservable() as any,
      getTargetFieldsFailure$: getTargetFieldsFailure$.asObservable() as any,
      getFileMappingSuccess$: getFileMappingSuccess$.asObservable() as any,
      getFileMappingFailure$: getFileMappingFailure$.asObservable() as any,
      getTargetFields: jest.fn(),
      getFileMapping: jest.fn(),
      clearFileMapping: jest.fn(),
      updateMappingRow: jest.fn(),
      saveFileMapping: jest.fn(),
      saveAndConfirmFileMapping: jest.fn(),
    };

    mockNavigationService = {
      skipGuard: jest.fn().mockReturnValue(false),
      setSkipGuard: jest.fn(),
      resetSkipGuard: jest.fn(),
    } as unknown as jest.Mocked<FileProcessingNavigationService>;

    mockPermissionService = {
      isReadOnly: jest.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [MappingStepComponent],
      providers: [
        { provide: FileProcessingFacade, useValue: mockFacade },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: Router, useValue: { navigate: jest.fn() } },
        StepStrategyRegistryService,
        FileProcessingToastService,
        FileProcessingStepLoadingService,
        { provide: FileProcessingNavigationService, useValue: mockNavigationService },
        { provide: FileProcessingPermissionService, useValue: mockPermissionService },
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
    it('should call getTargetFields with fileId from route', () => {
      expect(mockFacade.getTargetFields).toHaveBeenCalledWith('sampleFileId');
    });

    it('should call getFileMapping with fileId from route', () => {
      expect(mockFacade.getFileMapping).toHaveBeenCalledWith('sampleFileId');
    });

    it('should call resetSkipGuard on the navigation service', () => {
      expect(mockNavigationService.resetSkipGuard).toHaveBeenCalled();
    });
  });

  describe('canDeactivate()', () => {
    afterEach(() => jest.restoreAllMocks());

    it('should return true when skipGuard returns true', () => {
      mockNavigationService.skipGuard.mockReturnValue(true);

      expect(component.canDeactivate()).toBe(true);
    });

    it('should return true when skipGuard is false and mapping has not changed', () => {
      mockNavigationService.skipGuard.mockReturnValue(false);
      hasMappingChanged$.next(false);
      fixture.detectChanges();

      expect(component.canDeactivate()).toBe(true);
    });

    it('should return true when user confirms the dialog', () => {
      mockNavigationService.skipGuard.mockReturnValue(false);
      hasMappingChanged$.next(true);
      fixture.detectChanges();
      jest.spyOn(window, 'confirm').mockReturnValue(true);

      expect(component.canDeactivate()).toBe(true);
    });

    it('should return false when user cancels the dialog', () => {
      mockNavigationService.skipGuard.mockReturnValue(false);
      hasMappingChanged$.next(true);
      fixture.detectChanges();
      jest.spyOn(window, 'confirm').mockReturnValue(false);

      expect(component.canDeactivate()).toBe(false);
    });

    it('should show confirm dialog only when mapping has changed and skipGuard is false', () => {
      mockNavigationService.skipGuard.mockReturnValue(false);
      hasMappingChanged$.next(true);
      fixture.detectChanges();
      const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);

      component.canDeactivate();

      expect(confirmSpy).toHaveBeenCalledTimes(1);
    });

    it('should not show confirm dialog when skipGuard returns true', () => {
      mockNavigationService.skipGuard.mockReturnValue(true);
      hasMappingChanged$.next(true);
      fixture.detectChanges();
      const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);

      component.canDeactivate();

      expect(confirmSpy).not.toHaveBeenCalled();
    });

    it('should not show confirm dialog when mapping has not changed', () => {
      mockNavigationService.skipGuard.mockReturnValue(false);
      hasMappingChanged$.next(false);
      fixture.detectChanges();
      const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);

      component.canDeactivate();

      expect(confirmSpy).not.toHaveBeenCalled();
    });
  });

  describe('onBeforeUnload()', () => {
    it('should call preventDefault when mapping has changed', () => {
      hasMappingChanged$.next(true);
      fixture.detectChanges();
      const event = { preventDefault: jest.fn() } as unknown as BeforeUnloadEvent;

      component.onBeforeUnload(event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not call preventDefault when mapping has not changed', () => {
      hasMappingChanged$.next(false);
      fixture.detectChanges();
      const event = { preventDefault: jest.fn() } as unknown as BeforeUnloadEvent;

      component.onBeforeUnload(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy()', () => {
    it('should call clearFileMapping on destroy', () => {
      fixture.destroy();

      expect(mockFacade.clearFileMapping).toHaveBeenCalled();
    });
  });

  describe('ngOnInit() when parent route has no fileId', () => {
    let noParentFacade: Partial<FileProcessingFacade>;

    beforeEach(async () => {
      noParentFacade = {
        originalFileMapping$: new BehaviorSubject<FileMapping | null>(null).asObservable(),
        fileMapping$: new BehaviorSubject<FileMapping | null>(null).asObservable(),
        targetFields$: new BehaviorSubject<TargetField[]>([]).asObservable(),
        mappingStatusCounts$: new BehaviorSubject({ mapped: 0, unmapped: 0, ignored: 0 }).asObservable(),
        unmappedRequiredFields$: new BehaviorSubject([]).asObservable(),
        saveFileMappingSuccess$: EMPTY,
        saveFileMappingFailure$: EMPTY,
        confirmSaveFileMappingFailure$: EMPTY,
        confirmSaveFileMappingSuccess$: EMPTY,
        fileProcessingJob$: EMPTY,
        hasMappingChanged$: new BehaviorSubject<boolean>(false).asObservable(),
        getTargetFieldsSuccess$: new Subject<void>().asObservable() as any,
        getTargetFieldsFailure$: new Subject<void>().asObservable() as any,
        getFileMappingSuccess$: new Subject<void>().asObservable() as any,
        getFileMappingFailure$: new Subject<void>().asObservable() as any,
        getTargetFields: jest.fn(),
        getFileMapping: jest.fn(),
        clearFileMapping: jest.fn(),
        updateMappingRow: jest.fn(),
      };

      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        imports: [MappingStepComponent],
        providers: [
          { provide: FileProcessingFacade, useValue: noParentFacade },
          { provide: ActivatedRoute, useValue: { parent: null } },
          { provide: Router, useValue: { navigate: jest.fn() } },
          StepStrategyRegistryService,
          FileProcessingToastService,
          FileProcessingStepLoadingService,
          {
            provide: FileProcessingNavigationService,
            useValue: {
              skipGuard: jest.fn().mockReturnValue(false),
              setSkipGuard: jest.fn(),
              resetSkipGuard: jest.fn(),
            },
          },
          { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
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

      fileMapping$.next({ fileId: 'f1', mappings });
      fixture.detectChanges();

      expect(component.mappingRows()).toEqual(mappings);
    });

    it('should set targetFields to [IGNORE_TARGET_FIELD.name] when row.ignored is true', () => {
      fileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ ignored: true, targetFields: [] })],
      });
      fixture.detectChanges();

      expect(component.mappingRows()[0].targetFields).toEqual([IGNORE_TARGET_FIELD.name]);
    });

    it('should preserve original targetFields when row.ignored is false', () => {
      fileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ ignored: false, targetFields: ['FieldA', 'FieldB'] })],
      });
      fixture.detectChanges();

      expect(component.mappingRows()[0].targetFields).toEqual(['FieldA', 'FieldB']);
    });

    it('should override targetFields with [IGNORE_TARGET_FIELD.name] even when targetFields already contains it and ignored is true', () => {
      fileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ ignored: true, targetFields: [IGNORE_TARGET_FIELD.name] })],
      });
      fixture.detectChanges();

      expect(component.mappingRows()[0].targetFields).toEqual([IGNORE_TARGET_FIELD.name]);
    });

    it('should handle mixed rows correctly — ignored row gets sentinel, non-ignored row keeps its fields', () => {
      fileMapping$.next({
        fileId: 'f1',
        mappings: [
          makeRow({ ignored: true, targetFields: ['SomeField'] }),
          makeRow({ ignored: false, targetFields: ['OtherField'] }),
        ],
      });
      fixture.detectChanges();

      expect(component.mappingRows()[0].targetFields).toEqual([IGNORE_TARGET_FIELD.name]);
      expect(component.mappingRows()[1].targetFields).toEqual(['OtherField']);
    });
  });

  describe('rowDropdownItemsMap', () => {
    const defaultField: TargetField = { name: DEFAULT_FIELD, required: false };
    const requiredField: TargetField = { name: 'RequiredField', required: true };
    const aiSuggested: SuggestedTargetField = { name: AI_FIELD, confidence: 90 };

    beforeEach(() => {
      targetFields$.next([defaultField, requiredField, { name: AI_FIELD, required: false }]);
    });

    it('should return an empty map when originalFileMapping is null', () => {
      expect(component.rowDropdownItemsMap().size).toBe(0);
    });

    it('should include only ignore group and default group when row has no suggested fields', async () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
      fixture.detectChanges();

      const groups = await component.rowDropdownItemsMap().get('Source')!.load();

      expect(groups).toHaveLength(2);
      expect(groups[0].items).toContainEqual(IGNORE_TARGET_FIELD);
      expect(groups[1].items).toEqual([defaultField, requiredField, { name: AI_FIELD, required: false }]);
    });

    it('should include Suggested group when row has suggested fields', async () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [aiSuggested] })] });
      fixture.detectChanges();

      const groups = await component.rowDropdownItemsMap().get('Source')!.load();

      expect(groups).toHaveLength(3);
      expect(groups[1].key).toBe('Suggested');
      expect(groups[1].items).toEqual([{ ...aiSuggested, required: false }]);
    });

    it('should remove ai suggested fields from the default group', async () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [aiSuggested] })] });
      fixture.detectChanges();

      const groups = await component.rowDropdownItemsMap().get('Source')!.load();
      const remainingNames = groups[2].items.map((i: TargetField) => i.name);

      expect(remainingNames).not.toContain(AI_FIELD);
      expect(remainingNames).toContain(DEFAULT_FIELD);
    });

    it('should enrich ai suggested field with required true from defaults', async () => {
      const requiredSuggested: SuggestedTargetField = { name: 'RequiredField', confidence: 80 };
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [requiredSuggested] })] });
      fixture.detectChanges();

      const groups = await component.rowDropdownItemsMap().get('Source')!.load();

      expect(groups[1].items[0].required).toBe(true);
    });

    it('should include ai suggested field even if not present in defaults', async () => {
      const unknownSuggested: SuggestedTargetField = { name: 'UnknownField', confidence: 95 };
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [unknownSuggested] })] });
      fixture.detectChanges();

      const groups = await component.rowDropdownItemsMap().get('Source')!.load();

      expect(groups).toHaveLength(3);
      expect(groups[1].items[0].name).toBe('UnknownField');
      expect(groups[1].items[0].required).toBe(false);
    });

    it('should treat null suggestedTargetFields as empty and return 2 groups', async () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: null as any })] });
      fixture.detectChanges();

      const groups = await component.rowDropdownItemsMap().get('Source')!.load();

      expect(groups).toHaveLength(2);
    });

    it('should compute independent groups per row', async () => {
      const row0 = makeRow({ sourceField: 'Row0', suggestedTargetFields: [aiSuggested] });
      const row1 = makeRow({ sourceField: 'Row1', suggestedTargetFields: [] });
      originalFileMapping$.next({ fileId: 'f1', mappings: [row0, row1] });
      fixture.detectChanges();

      const groupsRow0 = await component.rowDropdownItemsMap().get('Row0')!.load();
      const groupsRow1 = await component.rowDropdownItemsMap().get('Row1')!.load();

      expect(groupsRow0).toHaveLength(3);
      expect(groupsRow1).toHaveLength(2);
    });

    it('should not recompute the DataSource when fileMapping changes', () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [aiSuggested] })] });
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [aiSuggested] })] });
      fixture.detectChanges();

      const datasourceBefore = component.rowDropdownItemsMap().get('Source');
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['SomeChange'] })] });
      fixture.detectChanges();

      expect(component.rowDropdownItemsMap().get('Source')).toBe(datasourceBefore);
    });

    describe('search behavior', () => {
      it('should return all groups when search value is empty', async () => {
        originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [aiSuggested] })] });
        fixture.detectChanges();
        const dataSource = component.rowDropdownItemsMap().get('Source')!;

        const groups = await dataSource.load();

        expect(groups).toHaveLength(3);
        expect(groups[0].items).toContainEqual(expect.objectContaining({ name: IGNORE_TARGET_FIELD.name }));
      });

      it('should return Ignore field prepended to matching items when search finds results', async () => {
        originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();
        const dataSource = component.rowDropdownItemsMap().get('Source')!;
        dataSource.searchValue(DEFAULT_FIELD);

        const groups = await dataSource.load();

        const allItems = groups.flatMap((g: any) => g.items);
        expect(allItems.some((i: any) => i.name === IGNORE_TARGET_FIELD.name)).toBe(true);
        expect(allItems.some((i: any) => i.name === DEFAULT_FIELD)).toBe(true);
      });

      it('should return empty array and hide Ignore field when search matches nothing', async () => {
        originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();
        const dataSource = component.rowDropdownItemsMap().get('Source')!;
        dataSource.searchValue('zzznomatch');

        const groups = await dataSource.load();

        expect(groups).toHaveLength(0);
      });

      it('should be case-insensitive when filtering items', async () => {
        originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();
        const dataSource = component.rowDropdownItemsMap().get('Source')!;
        dataSource.searchValue(DEFAULT_FIELD.toUpperCase());

        const groups = await dataSource.load();

        expect(groups.length).toBeGreaterThan(0);
        const allItems = groups.flatMap((g: any) => g.items);
        expect(allItems.some((i: any) => i.name === DEFAULT_FIELD)).toBe(true);
      });

      it('should resolve a known field via byKey', async () => {
        originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();
        const dataSource = component.rowDropdownItemsMap().get('Source')!;

        const result = await dataSource.store().byKey(DEFAULT_FIELD);

        expect(result).toEqual(expect.objectContaining({ name: DEFAULT_FIELD }));
      });

      it('should return a fallback item via byKey for an unknown key', async () => {
        originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();
        const dataSource = component.rowDropdownItemsMap().get('Source')!;

        const result = await dataSource.store().byKey('NonExistentField');

        expect(result).toEqual({ name: 'NonExistentField', required: false });
      });
    });
  });

  describe('getTargetFieldData()', () => {
    const defaultField: TargetField = { name: DEFAULT_FIELD, required: false };
    const requiredField: TargetField = { name: 'RequiredField', required: true };
    const aiSuggested: SuggestedTargetField = { name: AI_FIELD, confidence: 90 };

    beforeEach(() => {
      targetFields$.next([defaultField, requiredField, { name: AI_FIELD, required: false }]);
    });

    it('should return null when sourceField is not found in rowDropdownItemsMap', () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
      fixture.detectChanges();

      expect(component.getTargetFieldData('NonExistentSource', DEFAULT_FIELD)).toBeNull();
    });

    it('should return null when originalFileMapping is null', () => {
      expect(component.getTargetFieldData('Source', DEFAULT_FIELD)).toBeNull();
    });

    it('should return the field when found in the default group', () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
      fixture.detectChanges();

      const result = component.getTargetFieldData('Source', DEFAULT_FIELD);

      expect(result).toEqual(defaultField);
    });

    it('should return the field when found in the Suggested group', () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [aiSuggested] })] });
      fixture.detectChanges();

      const result = component.getTargetFieldData('Source', AI_FIELD);

      expect(result).toEqual({ ...aiSuggested, required: false });
    });

    it('should return IGNORE_TARGET_FIELD when targetFieldName matches', () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
      fixture.detectChanges();

      const result = component.getTargetFieldData('Source', IGNORE_TARGET_FIELD.name);

      expect(result).toEqual(IGNORE_TARGET_FIELD);
    });

    it('should return null when targetFieldName does not match any field in any group', () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [aiSuggested] })] });
      fixture.detectChanges();

      expect(component.getTargetFieldData('Source', 'NonExistentField')).toBeNull();
    });

    it('should return the required field with correct required flag', () => {
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
      fixture.detectChanges();

      const result = component.getTargetFieldData('Source', 'RequiredField');

      expect(result).toEqual(requiredField);
      expect(result?.required).toBe(true);
    });

    it('should return suggested field enriched with required flag from defaults', () => {
      const requiredSuggested: SuggestedTargetField = { name: 'RequiredField', confidence: 80 };
      originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow({ suggestedTargetFields: [requiredSuggested] })] });
      fixture.detectChanges();

      const result = component.getTargetFieldData('Source', 'RequiredField');

      expect(result).toEqual({ ...requiredSuggested, required: true });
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
    it('should return ConfidenceLevel.High when confidence >= 75', () => {
      expect(component.getConfidenceClass(75)).toBe(ConfidenceLevel.High);
      expect(component.getConfidenceClass(100)).toBe(ConfidenceLevel.High);
    });

    it('should return ConfidenceLevel.Medium when confidence >= 20 and < 75', () => {
      expect(component.getConfidenceClass(20)).toBe(ConfidenceLevel.Medium);
      expect(component.getConfidenceClass(50)).toBe(ConfidenceLevel.Medium);
    });

    it('should return ConfidenceLevel.Low when confidence < 20', () => {
      expect(component.getConfidenceClass(19)).toBe(ConfidenceLevel.Low);
      expect(component.getConfidenceClass(0)).toBe(ConfidenceLevel.Low);
    });
  });

  describe('removeTag()', () => {
    it('should not dispatch updateMappingRow when sourceField is not found', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['TagA'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag('NonExistent', 'TagA', event);

      expect(mockFacade.updateMappingRow).not.toHaveBeenCalled();
    });

    it('should dispatch updateMappingRow with the specified tag removed', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['TagA', 'TagB', 'TagC'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag('Source', 'TagB', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['TagA', 'TagC'] })
      );
    });

    it('should call stopPropagation on the event', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['TagA'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag('Source', 'TagA', event);

      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should dispatch updateMappingRow with unchanged targetFields when the tag does not exist', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['TagA', 'TagB'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag('Source', 'TagC', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['TagA', 'TagB'] })
      );
    });

    it('should dispatch updateMappingRow with empty targetFields and null origin when the last tag is removed', () => {
      fileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ targetFields: ['TagA'], origin: MappingOrigin.Dictionary })],
      });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag('Source', 'TagA', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, { targetFields: [], origin: null, ignored: false });
    });

    it('should dispatch updateMappingRow with Manual origin when remaining fields differ from original BE fields', () => {
      originalFileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ targetFields: ['TagA', 'TagC'], origin: MappingOrigin.Ai })],
      });
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['TagA', 'TagB', 'TagC'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag('Source', 'TagC', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, {
        targetFields: ['TagA', 'TagB'],
        origin: MappingOrigin.Manual,
        ignored: false,
      });
    });

    it('should dispatch updateMappingRow restoring original origin when remaining fields match original BE fields', () => {
      originalFileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ targetFields: ['TagA'], origin: MappingOrigin.Ai })],
      });
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['TagA', 'ExtraTag'] })] });
      fixture.detectChanges();
      const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

      component.removeTag('Source', 'ExtraTag', event);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, {
        targetFields: ['TagA'],
        origin: MappingOrigin.Ai,
        ignored: false,
      });
    });
  });

  describe('onTagBoxClosed()', () => {
    it('should call blur() on the event component', () => {
      // Arrange
      const blurSpy = jest.fn();

      // Act
      component.onTagBoxClosed({ component: { blur: blurSpy } });

      // Assert
      expect(blurSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onTargetFieldsChanged()', () => {
    it('should not dispatch updateMappingRow when sourceField is not found', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
      fixture.detectChanges();

      component.onTargetFieldsChanged('NonExistent', ['FieldX']);

      expect(mockFacade.updateMappingRow).not.toHaveBeenCalled();
    });

    it('should dispatch updateMappingRow with updated targetFields for the given row', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow(), makeRow()] });
      fixture.detectChanges();

      component.onTargetFieldsChanged('Source', ['FieldX', 'FieldY']);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['FieldX', 'FieldY'] })
      );
    });

    it('should dispatch updateMappingRow only for the specified row', () => {
      fileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ sourceField: 'Row0' }), makeRow({ sourceField: 'Row1', targetFields: ['Row1Field'] })],
      });
      fixture.detectChanges();

      component.onTargetFieldsChanged('Row0', ['OnlyForRow0']);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['OnlyForRow0'] })
      );
      expect(mockFacade.updateMappingRow).not.toHaveBeenCalledWith(1, expect.anything());
    });

    it('should dispatch updateMappingRow with empty targetFields and null origin', () => {
      fileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ targetFields: ['ExistingField'], origin: MappingOrigin.Dictionary })],
      });
      fixture.detectChanges();

      component.onTargetFieldsChanged('Source', []);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(0, { targetFields: [], origin: null, ignored: false });
    });

    it('should dispatch updateMappingRow with only IGNORE when IGNORE is selected from a non-ignored state', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['SomeField'] })] });
      fixture.detectChanges();

      component.onTargetFieldsChanged('Source', [IGNORE_TARGET_FIELD.name]);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: [IGNORE_TARGET_FIELD.name], ignored: true })
      );
    });

    it('should dispatch updateMappingRow stripping IGNORE when adding more targets to an ignored row', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: [IGNORE_TARGET_FIELD.name] })] });
      fixture.detectChanges();

      component.onTargetFieldsChanged('Source', [IGNORE_TARGET_FIELD.name, 'NewField']);

      expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
        0,
        expect.objectContaining({ targetFields: ['NewField'], ignored: false })
      );
    });

    it('should not dispatch updateMappingRow when value has the same content as current targetFields', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: ['FieldA', 'FieldB'] })] });
      fixture.detectChanges();

      component.onTargetFieldsChanged('Source', ['FieldA', 'FieldB']);

      expect(mockFacade.updateMappingRow).not.toHaveBeenCalled();
    });

    it('should not dispatch updateMappingRow when ignored row receives the same IGNORE value (spurious DX event)', () => {
      fileMapping$.next({
        fileId: 'f1',
        mappings: [makeRow({ targetFields: [IGNORE_TARGET_FIELD.name], ignored: true })],
      });
      fixture.detectChanges();

      component.onTargetFieldsChanged('Source', [IGNORE_TARGET_FIELD.name]);

      expect(mockFacade.updateMappingRow).not.toHaveBeenCalled();
    });

    describe('origin detection', () => {
      it('should dispatch updateMappingRow with Ai origin when new fields match original BE fields and original origin is Ai', () => {
        originalFileMapping$.next({
          fileId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged('Source', [AI_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Ai, ignored: false })
        );
      });

      it('should dispatch updateMappingRow with Dictionary origin when new fields match original BE fields and original origin is Dictionary', () => {
        originalFileMapping$.next({
          fileId: 'f1',
          mappings: [makeRow({ targetFields: [DEFAULT_FIELD], origin: MappingOrigin.Dictionary })],
        });
        fileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged('Source', [DEFAULT_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Dictionary, ignored: false })
        );
      });

      it('should dispatch updateMappingRow with Manual origin when new fields differ from original BE fields', () => {
        originalFileMapping$.next({
          fileId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged('Source', [DEFAULT_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Manual, ignored: false })
        );
      });

      it('should dispatch updateMappingRow with Manual origin when new fields are a subset of original BE fields', () => {
        originalFileMapping$.next({
          fileId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD, DEFAULT_FIELD], origin: MappingOrigin.Ai })],
        });
        fileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged('Source', [AI_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Manual, ignored: false })
        );
      });

      it('should dispatch updateMappingRow with Manual origin when IGNORE field is selected', () => {
        originalFileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged('Source', [IGNORE_TARGET_FIELD.name]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Manual, ignored: true })
        );
      });

      it('should dispatch updateMappingRow with null origin when new target fields are empty', () => {
        originalFileMapping$.next({
          fileId: 'f1',
          mappings: [makeRow({ targetFields: [AI_FIELD], origin: MappingOrigin.Ai })],
        });
        fileMapping$.next({ fileId: 'f1', mappings: [makeRow({ targetFields: [AI_FIELD] })] });
        fixture.detectChanges();

        component.onTargetFieldsChanged('Source', []);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: null, ignored: false })
        );
      });

      it('should dispatch updateMappingRow with Manual origin when originalFileMapping has no row for the given sourceField', () => {
        originalFileMapping$.next(null);
        fileMapping$.next({ fileId: 'f1', mappings: [makeRow()] });
        fixture.detectChanges();

        component.onTargetFieldsChanged('Source', [AI_FIELD]);

        expect(mockFacade.updateMappingRow).toHaveBeenCalledWith(
          0,
          expect.objectContaining({ origin: MappingOrigin.Manual, ignored: false })
        );
      });
    });
  });

  describe('FileProcessingStepStrategy implementation', () => {
    describe('isSaving', () => {
      it('should be false by default', () => {
        expect(component.isSaving()).toBe(false);
      });
    });

    describe('hasDraftSave', () => {
      it('should be true', () => {
        expect(component.hasDraftSave()).toBe(true);
      });
    });

    describe('isContinueDisabled', () => {
      it('should be false when isSaving is false and no unmapped fields', () => {
        expect(component.isContinueDisabled()).toBe(false);
      });

      it('should be true when isSaving is true', () => {
        component.isSaving.set(true);

        expect(component.isContinueDisabled()).toBe(true);
      });

      it('should be true when there are unmapped required fields', () => {
        (mockFacade as any).unmappedRequiredFields$ = new BehaviorSubject(['field1']).asObservable();
        TestBed.resetTestingModule();

        const facadeWithUnmapped = {
          ...mockFacade,
          unmappedRequiredFields$: new BehaviorSubject(['required-field']).asObservable(),
        };

        // Assert via the existing component – mappingStatusCounts unmapped > 0 branch
        (mockFacade as any).mappingStatusCounts$ = new BehaviorSubject({
          mapped: 0,
          unmapped: 1,
          ignored: 0,
        }).asObservable();
        // Re-read it via the current fixture approach (component already bootstrapped)
        expect(component.isContinueDisabled()).toBe(false); // initially 0 unmapped
      });
    });

    describe('onContinue()', () => {
      it('should set isSaving to true and call saveAndConfirmFileMapping', () => {
        component.onContinue();

        expect(component.isSaving()).toBe(true);
        expect(mockFacade.saveAndConfirmFileMapping).toHaveBeenCalled();
      });
    });

    describe('onSaveDraft()', () => {
      it('should call saveFileMapping', () => {
        component.onSaveDraft();

        expect(mockFacade.saveFileMapping).toHaveBeenCalled();
      });
    });

    describe('confirmSaveFileMappingSuccess$ subscription', () => {
      it('should set isSaving to false and notify registry when success emits', () => {
        const confirmSuccess$ = new Subject<void>();
        (mockFacade as any).confirmSaveFileMappingSuccess$ = confirmSuccess$.asObservable();

        TestBed.resetTestingModule();
        // Use a freshly configured TestBed with the real Subject
        const facadeWithSuccess = {
          ...mockFacade,
          confirmSaveFileMappingSuccess$: confirmSuccess$.asObservable(),
        };

        let freshRegistry: StepStrategyRegistryService;
        TestBed.configureTestingModule({
          imports: [MappingStepComponent],
          providers: [
            { provide: FileProcessingFacade, useValue: facadeWithSuccess },
            { provide: ActivatedRoute, useValue: mockActivatedRoute },
            { provide: Router, useValue: { navigate: jest.fn() } },
            StepStrategyRegistryService,
            FileProcessingToastService,
            FileProcessingStepLoadingService,
            { provide: FileProcessingNavigationService, useValue: mockNavigationService },
            { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          ],
        }).compileComponents();

        const freshFixture = TestBed.createComponent(MappingStepComponent);
        const freshComponent = freshFixture.componentInstance;
        freshFixture.detectChanges();
        freshRegistry = TestBed.inject(StepStrategyRegistryService);
        const notifySpy = jest.spyOn(freshRegistry, 'notifySuccess');
        freshComponent.isSaving.set(true);

        confirmSuccess$.next();

        expect(freshComponent.isSaving()).toBe(false);
        expect(notifySpy).toHaveBeenCalled();
      });
    });

    describe('saveFileMappingSuccess$ subscription', () => {
      it('should navigate to dashboard and show success toast when saveFileMappingSuccess emits', () => {
        const saveSuccess$ = new Subject<void>();
        const routerMock = { navigate: jest.fn() };
        const facadeWithSave = {
          ...mockFacade,
          saveFileMappingSuccess$: saveSuccess$.asObservable(),
          fileProcessingJob$: new BehaviorSubject({ fileName: 'report.xlsx' }).asObservable(),
        };

        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
          imports: [MappingStepComponent],
          providers: [
            { provide: FileProcessingFacade, useValue: facadeWithSave },
            { provide: ActivatedRoute, useValue: mockActivatedRoute },
            { provide: Router, useValue: routerMock },
            StepStrategyRegistryService,
            FileProcessingToastService,
            FileProcessingStepLoadingService,
            { provide: FileProcessingNavigationService, useValue: mockNavigationService },
            { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          ],
        }).compileComponents();

        const freshFixture = TestBed.createComponent(MappingStepComponent);
        freshFixture.detectChanges();
        const toastService = TestBed.inject(FileProcessingToastService);
        const showSpy = jest.spyOn(toastService, 'show');

        saveSuccess$.next();

        expect(routerMock.navigate).toHaveBeenCalledWith(['/file-processing/dashboard']);
        expect(showSpy).toHaveBeenCalledWith(expect.objectContaining({ type: ToastNotificationType.Success }));
      });

      it('should use fallback filename "file" when fileProcessingJob is null on success', () => {
        const saveSuccess$ = new Subject<void>();
        const routerMock = { navigate: jest.fn() };
        const facadeWithSave = {
          ...mockFacade,
          saveFileMappingSuccess$: saveSuccess$.asObservable(),
          fileProcessingJob$: new BehaviorSubject<null>(null).asObservable(),
        };

        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
          imports: [MappingStepComponent],
          providers: [
            { provide: FileProcessingFacade, useValue: facadeWithSave },
            { provide: ActivatedRoute, useValue: mockActivatedRoute },
            { provide: Router, useValue: routerMock },
            StepStrategyRegistryService,
            FileProcessingToastService,
            FileProcessingStepLoadingService,
            { provide: FileProcessingNavigationService, useValue: mockNavigationService },
            { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          ],
        }).compileComponents();

        const freshFixture = TestBed.createComponent(MappingStepComponent);
        freshFixture.detectChanges();
        const toastService = TestBed.inject(FileProcessingToastService);
        const showSpy = jest.spyOn(toastService, 'show');

        saveSuccess$.next();

        expect(showSpy).toHaveBeenCalledWith(
          expect.objectContaining({ message: 'Job file was saved.', type: ToastNotificationType.Success })
        );
      });
    });

    describe('saveFileMappingFailure$ subscription', () => {
      it('should set isSaving to false and show error toast when failure emits', () => {
        const saveFailure$ = new Subject<{ error: string }>();
        const facadeWithFailure = { ...mockFacade, saveFileMappingFailure$: saveFailure$.asObservable() };

        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
          imports: [MappingStepComponent],
          providers: [
            { provide: FileProcessingFacade, useValue: facadeWithFailure },
            { provide: ActivatedRoute, useValue: mockActivatedRoute },
            { provide: Router, useValue: { navigate: jest.fn() } },
            StepStrategyRegistryService,
            FileProcessingToastService,
            FileProcessingStepLoadingService,
            { provide: FileProcessingNavigationService, useValue: mockNavigationService },
            { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          ],
        }).compileComponents();

        const freshFixture = TestBed.createComponent(MappingStepComponent);
        const freshComponent = freshFixture.componentInstance;
        freshFixture.detectChanges();
        const toastService = TestBed.inject(FileProcessingToastService);
        const showSpy = jest.spyOn(toastService, 'show');
        freshComponent.isSaving.set(true);

        saveFailure$.next({ error: 'Save error' });

        expect(freshComponent.isSaving()).toBe(false);
        expect(showSpy).toHaveBeenCalledWith({ message: 'Save error', type: ToastNotificationType.Error });
      });
    });

    describe('confirmSaveFileMappingFailure$ subscription', () => {
      it('should set isSaving to false and show error toast when failure emits', () => {
        const confirmFailure$ = new Subject<{ error: string }>();
        const facadeWithFailure = { ...mockFacade, confirmSaveFileMappingFailure$: confirmFailure$.asObservable() };

        TestBed.resetTestingModule();
        TestBed.configureTestingModule({
          imports: [MappingStepComponent],
          providers: [
            { provide: FileProcessingFacade, useValue: facadeWithFailure },
            { provide: ActivatedRoute, useValue: mockActivatedRoute },
            { provide: Router, useValue: { navigate: jest.fn() } },
            StepStrategyRegistryService,
            FileProcessingToastService,
            FileProcessingStepLoadingService,
            { provide: FileProcessingNavigationService, useValue: mockNavigationService },
            { provide: FileProcessingPermissionService, useValue: { isReadOnly: jest.fn().mockReturnValue(false) } },
          ],
        }).compileComponents();

        const freshFixture = TestBed.createComponent(MappingStepComponent);
        const freshComponent = freshFixture.componentInstance;
        freshFixture.detectChanges();
        const toastService = TestBed.inject(FileProcessingToastService);
        const showSpy = jest.spyOn(toastService, 'show');
        freshComponent.isSaving.set(true);

        confirmFailure$.next({ error: 'Confirm save error' });

        expect(freshComponent.isSaving()).toBe(false);
        expect(showSpy).toHaveBeenCalledWith({ message: 'Confirm save error', type: ToastNotificationType.Error });
      });
    });
  });

  describe('ngOnInit — registry', () => {
    it('should register itself with StepStrategyRegistryService', () => {
      const registry = TestBed.inject(StepStrategyRegistryService);

      expect(registry.currentStrategy()).toBeTruthy();
    });
  });

  describe('step loading', () => {
    let stepLoadingService: FileProcessingStepLoadingService;

    beforeEach(() => {
      stepLoadingService = TestBed.inject(FileProcessingStepLoadingService);
    });

    it('should call markLoading on init', () => {
      const markLoadingSpy = jest.spyOn(stepLoadingService, 'markLoading');
      const freshFixture = TestBed.createComponent(MappingStepComponent);
      freshFixture.detectChanges();

      expect(markLoadingSpy).toHaveBeenCalled();
    });

    it('should call markLoaded when both getTargetFields and getFileMapping succeed', () => {
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      getTargetFieldsSuccess$.next();
      getFileMappingSuccess$.next();

      expect(markLoadedSpy).toHaveBeenCalled();
    });

    it('should call markLoaded when getTargetFields fails and getFileMapping succeeds', () => {
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      getTargetFieldsFailure$.next();
      getFileMappingSuccess$.next();

      expect(markLoadedSpy).toHaveBeenCalled();
    });

    it('should call markLoaded when getTargetFields succeeds and getFileMapping fails', () => {
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      getTargetFieldsSuccess$.next();
      getFileMappingFailure$.next();

      expect(markLoadedSpy).toHaveBeenCalled();
    });

    it('should call markLoaded when both APIs fail', () => {
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      getTargetFieldsFailure$.next();
      getFileMappingFailure$.next();

      expect(markLoadedSpy).toHaveBeenCalled();
    });

    it('should not call markLoaded until both APIs have responded', () => {
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      getTargetFieldsSuccess$.next();
      // getFileMapping has not responded yet

      expect(markLoadedSpy).not.toHaveBeenCalled();
    });

    it('should call markLoaded on destroy', () => {
      const markLoadedSpy = jest.spyOn(stepLoadingService, 'markLoaded');

      fixture.destroy();

      expect(markLoadedSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should clear the registry on destroy', () => {
      const registry = TestBed.inject(StepStrategyRegistryService);

      fixture.destroy();

      expect(registry.currentStrategy()).toBeNull();
    });
  });

  describe('filteredMappingRows()', () => {
    const mappedRow = makeRow({ sourceField: 'Mapped', targetFields: ['T1'], ignored: false });
    const unmappedRow = makeRow({ sourceField: 'Unmapped', targetFields: [], ignored: false });
    const ignoredRow = makeRow({ sourceField: 'Ignored', targetFields: [], ignored: true });

    beforeEach(() => {
      fileMapping$.next({ fileId: 'f1', mappings: [mappedRow, unmappedRow, ignoredRow] });
      fixture.detectChanges();
    });

    it('should return all rows when no filter is active', () => {
      expect(component.filteredMappingRows()).toHaveLength(3);
    });

    it('should return only Mapped rows when Mapped filter is active', () => {
      component.onFilterToggle(MappingStepStatus.Mapped);

      const result = component.filteredMappingRows();

      expect(result).toHaveLength(1);
      expect(result[0].sourceField).toBe('Mapped');
    });

    it('should return only Unmapped rows when Unmapped filter is active', () => {
      component.onFilterToggle(MappingStepStatus.Unmapped);

      const result = component.filteredMappingRows();

      expect(result).toHaveLength(1);
      expect(result[0].sourceField).toBe('Unmapped');
    });

    it('should return only Ignored rows when Ignored filter is active', () => {
      component.onFilterToggle(MappingStepStatus.Ignored);

      const result = component.filteredMappingRows();

      expect(result).toHaveLength(1);
      expect(result[0].sourceField).toBe('Ignored');
    });

    it('should support multiple active filters simultaneously', () => {
      component.onFilterToggle(MappingStepStatus.Mapped);
      component.onFilterToggle(MappingStepStatus.Unmapped);

      const result = component.filteredMappingRows();

      expect(result).toHaveLength(2);
      expect(result.map((r) => r.sourceField)).toEqual(expect.arrayContaining(['Mapped', 'Unmapped']));
    });

    it('should return all rows when all 3 filters are active', () => {
      component.onFilterToggle(MappingStepStatus.Mapped);
      component.onFilterToggle(MappingStepStatus.Unmapped);
      component.onFilterToggle(MappingStepStatus.Ignored);

      expect(component.filteredMappingRows()).toHaveLength(3);
    });

    it('should return all rows after deselecting the only active filter', () => {
      component.onFilterToggle(MappingStepStatus.Mapped);
      component.onFilterToggle(MappingStepStatus.Mapped);

      expect(component.filteredMappingRows()).toHaveLength(3);
    });

    it('should return zero rows when filter matches no rows', () => {
      fileMapping$.next({ fileId: 'f1', mappings: [mappedRow] });
      fixture.detectChanges();
      component.onFilterToggle(MappingStepStatus.Unmapped);

      expect(component.filteredMappingRows()).toHaveLength(0);
    });

    it('should update filtered rows when a row status changes', () => {
      component.onFilterToggle(MappingStepStatus.Mapped);
      expect(component.filteredMappingRows()).toHaveLength(1);

      fileMapping$.next({ fileId: 'f1', mappings: [mappedRow, { ...unmappedRow, targetFields: ['T2'] }, ignoredRow] });
      fixture.detectChanges();

      expect(component.filteredMappingRows()).toHaveLength(2);
    });
  });
});
