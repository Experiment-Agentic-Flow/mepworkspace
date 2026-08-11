import { Injectable, inject } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { BehaviorSubject, combineLatest, take } from 'rxjs';

import * as FileProcessingActions from './file-processing.actions';
import * as FileProcessingSelectors from './file-processing.selectors';
import { FileMetadata, MappingField, FileCalculation } from '@hcworkspace/building-materials/file-processing/model';

@Injectable()
export class FileProcessingFacade {
  private readonly store = inject(Store);
  private readonly actions$ = inject(Actions);

  loaded$ = this.store.pipe(select(FileProcessingSelectors.selectFileProcessingLoaded));
  allFileProcessing$ = this.store.pipe(select(FileProcessingSelectors.selectAllFileProcessing));
  selectedFileProcessing$ = this.store.pipe(select(FileProcessingSelectors.selectEntity));
  uploadFileStatus$ = this.store.pipe(select(FileProcessingSelectors.selectUploadFileStatus));
  uploadedFileId$ = this.store.pipe(select(FileProcessingSelectors.selectUploadedFileId));
  manufacturers$ = this.store.pipe(select(FileProcessingSelectors.selectManufacturers));
  fileProcessingJobs$ = this.store.pipe(select(FileProcessingSelectors.selectFileProcessingJobs));
  fileProcessingJob$ = this.store.pipe(select(FileProcessingSelectors.selectFileProcessingJob));
  calculations$ = this.store.pipe(select(FileProcessingSelectors.selectCalculationsWithPk));
  primaryKeyTargetFields$ = this.store.pipe(select(FileProcessingSelectors.selectPrimaryKeyTargetFields));
  addedCalculationRows$ = this.store.pipe(select(FileProcessingSelectors.selectAddedCalculationRows));
  dismissedCalculationFields$ = this.store.pipe(select(FileProcessingSelectors.selectDismissedCalculationFields));
  comparisonResults$ = this.store.pipe(select(FileProcessingSelectors.selectComparisonResults));
  users$ = this.store.select(FileProcessingSelectors.selectUsers);

  uploadFileSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.uploadFileSuccess));
  uploadFileError$ = this.store.pipe(select(FileProcessingSelectors.selectUploadFileError));
  targetFields$ = this.store.pipe(select(FileProcessingSelectors.selectTargetFields));
  fileMapping$ = this.store.pipe(select(FileProcessingSelectors.selectFileMapping));
  originalFileMapping$ = this.store.pipe(select(FileProcessingSelectors.selectOriginalFileMapping));
  mappingStatusCounts$ = this.store.pipe(select(FileProcessingSelectors.selectMappingStatusCounts));
  unmappedRequiredFields$ = this.store.pipe(select(FileProcessingSelectors.selectUnmappedRequiredFields));
  hasMappingChanged$ = this.store.pipe(select(FileProcessingSelectors.selectHasMappingChanged));
  hasBusinessRulesChanged$ = this.store.pipe(select(FileProcessingSelectors.selectHasBusinessRulesChanged));
  getTargetFieldsSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.getTargetFieldsSuccess));
  getTargetFieldsFailure$ = this.actions$.pipe(ofType(FileProcessingActions.getTargetFieldsFailure));
  getFileMappingSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.getFileMappingSuccess));
  getFileMappingFailure$ = this.actions$.pipe(ofType(FileProcessingActions.getFileMappingFailure));
  saveFileMappingSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.saveFileMappingSuccess));
  saveFileMappingFailure$ = this.actions$.pipe(ofType(FileProcessingActions.saveFileMappingFailure));
  confirmSaveFileMappingSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.confirmSaveFileMappingSuccess));
  confirmSaveFileMappingFailure$ = this.actions$.pipe(ofType(FileProcessingActions.confirmSaveFileMappingFailure));
  getCalculationsSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.getCalculationsSuccess));
  getCalculationsFailure$ = this.actions$.pipe(ofType(FileProcessingActions.getCalculationsFailure));
  saveCalculationsSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.saveCalculationsSuccess));
  saveCalculationsFailure$ = this.actions$.pipe(ofType(FileProcessingActions.saveCalculationsFailure));
  confirmCalculationsSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.confirmCalculationsSuccess));
  confirmCalculationsFailure$ = this.actions$.pipe(ofType(FileProcessingActions.confirmCalculationsFailure));
  getComparisonResultsSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.getComparisonResultsSuccess));
  getComparisonResultsFailure$ = this.actions$.pipe(ofType(FileProcessingActions.getComparisonResultsFailure));
  confirmTransformationSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.confirmTransformationSuccess));
  confirmTransformationFailure$ = this.actions$.pipe(ofType(FileProcessingActions.confirmTransformationFailure));
  confirmComparisonSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.confirmComparisonSuccess));
  confirmComparisonFailure$ = this.actions$.pipe(ofType(FileProcessingActions.confirmComparisonFailure));
  downloadTransformationErrorReportSuccess$ = this.actions$.pipe(
    ofType(FileProcessingActions.downloadTransformationErrorReportSuccess)
  );
  downloadTransformationErrorReportFailure$ = this.actions$.pipe(
    ofType(FileProcessingActions.downloadTransformationErrorReportFailure)
  );
  downloadRawFileSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.downloadRawFileSuccess));
  downloadRawFileFailure$ = this.actions$.pipe(ofType(FileProcessingActions.downloadRawFileFailure));
  calculationChanges$ = this.store.pipe(select(FileProcessingSelectors.selectCalculationChanges));
  getCalculationChangesSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.getCalculationChangesSuccess));
  getCalculationChangesFailure$ = this.actions$.pipe(ofType(FileProcessingActions.getCalculationChangesFailure));
  deleteBusinessRuleSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.deleteBusinessRuleSuccess));
  deleteBusinessRuleFailure$ = this.actions$.pipe(ofType(FileProcessingActions.deleteBusinessRuleFailure));

  isFormulaValidating$ = this.store.pipe(select(FileProcessingSelectors.selectIsFormulaValidating));
  isFormulaValid$ = this.store.pipe(select(FileProcessingSelectors.selectIsFormulaValid));
  formulaValidationError$ = this.store.pipe(select(FileProcessingSelectors.selectFormulaValidationError));
  validateFormulaSuccess$ = this.actions$.pipe(ofType(FileProcessingActions.validateFormulaSuccess));
  validateFormulaFailure$ = this.actions$.pipe(ofType(FileProcessingActions.validateFormulaFailure));

  private readonly _comparisonApproved$ = new BehaviorSubject<boolean>(false);
  readonly comparisonApproved$ = this._comparisonApproved$.asObservable();

  private readonly _pendingCalculationFields$ = new BehaviorSubject<string[]>([]);
  readonly pendingCalculationFields$ = this._pendingCalculationFields$.asObservable();

  dispatchComparisonApproved(): void {
    this._comparisonApproved$.next(true);
  }

  clearComparisonApproved(): void {
    this._comparisonApproved$.next(false);
  }

  setPendingCalculationFields(fields: string[]): void {
    this._pendingCalculationFields$.next(fields);
  }

  uploadFile(file: File, metadata: FileMetadata): void {
    this.store.dispatch(FileProcessingActions.uploadFile({ file, metadata }));
  }

  cancelUpload(): void {
    this.store.dispatch(FileProcessingActions.cancelUpload());
  }

  deleteFile(): void {
    this.uploadedFileId$.pipe(take(1)).subscribe((id) => {
      if (id) {
        this.store.dispatch(FileProcessingActions.deleteFile({ id }));
      }
    });
  }

  getManufacturers(): void {
    this.store.dispatch(FileProcessingActions.loadManufacturers());
  }

  saveFileMetadata(fileId: string, metadata: Partial<FileMetadata>): void {
    this.store.dispatch(FileProcessingActions.saveFileMetadata({ fileId, metadata }));
  }

  getFiles(): void {
    this.store.dispatch(FileProcessingActions.getFiles());
  }

  loadUsers(): void {
    this.store.dispatch(FileProcessingActions.loadUsers());
  }

  getFile(fileId: string): void {
    this.store.dispatch(FileProcessingActions.getFile({ fileId }));
  }

  getTargetFields(fileId: string): void {
    this.store.dispatch(FileProcessingActions.getTargetFields({ fileId }));
  }

  getFileMapping(fileId: string): void {
    this.store.dispatch(FileProcessingActions.getFileMapping({ fileId }));
  }

  clearFileMapping(): void {
    this.store.dispatch(FileProcessingActions.clearFileMapping());
  }

  updateMappingRow(index: number, changes: Partial<MappingField>): void {
    this.store.dispatch(FileProcessingActions.updateMappingRow({ index, changes }));
  }

  saveFileMapping(): void {
    this.fileMapping$.pipe(take(1)).subscribe((fileMapping) => {
      if (fileMapping) {
        this.store.dispatch(FileProcessingActions.saveFileMapping({ fileMapping }));
      }
    });
  }

  saveAndConfirmFileMapping(): void {
    this.fileMapping$.pipe(take(1)).subscribe((fileMapping) => {
      if (fileMapping) {
        this.store.dispatch(FileProcessingActions.saveAndConfirmFileMapping({ fileMapping }));
      }
    });
  }

  getCalculations(fileId: string): void {
    this.store.dispatch(FileProcessingActions.getCalculations({ fileId }));
  }

  togglePrimaryKey(targetField: string): void {
    this.store.dispatch(FileProcessingActions.togglePrimaryKeyTargetField({ targetField }));
  }

  addCalculationRow(calculation: FileCalculation): void {
    this.store.dispatch(FileProcessingActions.addCalculationRow({ calculation }));
  }

  removeCalculationRow(targetField: string): void {
    this.store.dispatch(FileProcessingActions.removeCalculationRow({ targetField }));
  }

  updateCalculationFormula(targetField: string, formula: string | null): void {
    this.store.dispatch(FileProcessingActions.updateCalculationFormula({ targetField, formula }));
  }

  saveCalculations(fileId: string, excludedFields: string[] = []): void {
    combineLatest([
      this.store.pipe(select(FileProcessingSelectors.selectCalculations)),
      this.store.pipe(select(FileProcessingSelectors.selectAddedCalculationRows)),
      this.primaryKeyTargetFields$,
    ])
      .pipe(take(1))
      .subscribe(([calculations, addedRows, primaryKeyTargetFields]) => {
        const allCalculations = [...calculations, ...addedRows];
        const filteredCalculations = allCalculations.filter((c) => !excludedFields.includes(c.targetField));
        const filteredPrimaryKeyFields = primaryKeyTargetFields.filter((f) => !excludedFields.includes(f));
        this.store.dispatch(
          FileProcessingActions.saveCalculations({
            fileId,
            calculations: filteredCalculations,
            primaryKeyTargetFields: filteredPrimaryKeyFields,
          })
        );
      });
  }

  confirmCalculations(fileId: string): void {
    this.store.dispatch(FileProcessingActions.confirmCalculations({ fileId }));
  }

  loadComparisonResults(fileId: string, pageNumber: number, pageSize: number, status?: string): void {
    this.store.dispatch(FileProcessingActions.getComparisonResults({ fileId, pageNumber, pageSize, status }));
  }

  confirmTransformation(fileId: string): void {
    this.store.dispatch(FileProcessingActions.confirmTransformation({ fileId }));
  }

  confirmComparison(fileId: string): void {
    this.store.dispatch(FileProcessingActions.confirmComparison({ fileId }));
  }

  downloadTransformationErrorReport(fileId: string): void {
    this.store.dispatch(FileProcessingActions.downloadTransformationErrorReport({ fileId }));
  }

  downloadRawFile(fileId: string): void {
    this.store.dispatch(FileProcessingActions.downloadRawFile({ fileId }));
  }

  getCalculationChanges(fileId: string): void {
    this.store.dispatch(FileProcessingActions.getCalculationChanges({ fileId }));
  }

  deleteBusinessRule(fileId: string, targetField: string, formula: string): void {
    this.store.dispatch(FileProcessingActions.deleteBusinessRule({ fileId, targetField, formula }));
  }

  validateFormula(formula: string, sourceFields: string[]): void {
    this.store.dispatch(FileProcessingActions.validateFormula({ formula, sourceFields }));
  }

  resetFormulaValidation(): void {
    this.store.dispatch(FileProcessingActions.resetFormulaValidation());
  }
}
