import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FILE_PROCESSING_FEATURE_KEY, FileProcessingState, fileProcessingAdapter } from './file-processing.reducer';
import { FileCalculation, IGNORE_TARGET_FIELD } from '@hcworkspace/building-materials/file-processing/model';

export const selectFileProcessingState = createFeatureSelector<FileProcessingState>(FILE_PROCESSING_FEATURE_KEY);

const { selectAll, selectEntities } = fileProcessingAdapter.getSelectors();

export const selectFileProcessingLoaded = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.loaded
);

export const selectFileProcessingError = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.error
);

export const selectAllFileProcessing = createSelector(selectFileProcessingState, (state: FileProcessingState) =>
  selectAll(state)
);

export const selectFileProcessingEntities = createSelector(selectFileProcessingState, (state: FileProcessingState) =>
  selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.selectedId
);

export const selectEntity = createSelector(selectFileProcessingEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);

export const selectUploadFileStatus = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.uploadFileStatus
);

export const selectUploadFileError = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.uploadFileError
);

export const selectManufacturers = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.manufacturers
);

export const selectFileProcessingJobs = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.fileProcessingJobs
);

export const selectUploadedFileId = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.uploadedFileId
);

export const selectTargetFields = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.targetFields
);

export const selectFileMapping = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.fileMapping
);

export const selectOriginalFileMapping = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.originalFileMapping
);

export const selectActiveMappings = createSelector(selectFileMapping, (fileMapping) => fileMapping?.mappings ?? []);

export const selectMappingStatusCounts = createSelector(selectActiveMappings, (mappings) => {
  const counts = { mapped: 0, unmapped: 0, ignored: 0 };
  for (const mapping of mappings) {
    if (mapping.ignored || mapping.targetFields?.includes(IGNORE_TARGET_FIELD.name)) {
      counts.ignored++;
    } else if (mapping.targetFields?.length > 0) {
      counts.mapped++;
    } else {
      counts.unmapped++;
    }
  }
  return counts;
});

export const selectRequiredTargetFields = createSelector(selectTargetFields, (targetFields) =>
  targetFields.filter((f) => f.required)
);

export const selectUnmappedRequiredFields = createSelector(
  selectRequiredTargetFields,
  selectActiveMappings,
  (requiredFields, mappings) =>
    requiredFields.filter(
      (f) => !mappings.some((mapping) => !mapping.ignored && mapping.targetFields?.includes(f.name))
    )
);

export const selectHasMappingChanged = createSelector(
  selectFileMapping,
  selectOriginalFileMapping,
  (fileMapping, originalFileMapping) => fileMapping !== originalFileMapping
);

export const selectOriginalPrimaryKeyTargetFields = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.originalPrimaryKeyTargetFields
);

export const selectOriginalCalculations = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.originalCalculations
);

export const selectFileProcessingJob = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.fileProcessingJob
);

export const selectCalculations = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.calculations ?? []
);

export const selectPrimaryKeyTargetFields = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.primaryKeyTargetFields
);

export const selectCalculationsWithPk = createSelector(
  selectCalculations,
  selectPrimaryKeyTargetFields,
  (calculations: FileCalculation[], pkFields: string[]) =>
    calculations.map((c) => ({ ...c, isPrimaryKey: pkFields.includes(c.targetField) }))
);

export const selectComparisonResults = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.comparisonResults
);

export const selectCalculationChanges = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.calculationChanges
);

export const selectAddedCalculationRows = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.addedCalculationRows
);

export const selectDismissedCalculationFields = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.dismissedCalculationFields
);

export const selectHasBusinessRulesChanged = createSelector(
  selectPrimaryKeyTargetFields,
  selectOriginalPrimaryKeyTargetFields,
  selectAddedCalculationRows,
  selectDismissedCalculationFields,
  (pkFields, originalPkFields, addedRows, dismissedFields) => {
    const pkChanged =
      pkFields.length !== originalPkFields.length || !pkFields.every((f) => originalPkFields.includes(f));
    const hasAddedRows = !!addedRows.length;
    const hasDismissedFields = !!dismissedFields.length;
    return pkChanged || hasAddedRows || hasDismissedFields;
  }
);

export const selectUsers = createSelector(selectFileProcessingState, (state: FileProcessingState) => state.users);

export const selectFormulaValidation = createSelector(
  selectFileProcessingState,
  (state: FileProcessingState) => state.formulaValidation
);

export const selectIsFormulaValidating = createSelector(
  selectFormulaValidation,
  (validation) => validation.isValidating
);

export const selectIsFormulaValid = createSelector(selectFormulaValidation, (validation) => validation.isValid);

export const selectFormulaValidationError = createSelector(
  selectFormulaValidation,
  (validation) => validation.errorMessage
);
