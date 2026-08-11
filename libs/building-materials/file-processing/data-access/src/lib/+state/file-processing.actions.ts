import { createAction, props } from '@ngrx/store';
import { FileProcessingState } from './file-processing.reducer';
import {
  FileProcessingEntity,
  FileJob,
  User,
  Manufacturer,
  FileMetadata,
  TargetField,
  FileMapping,
  MappingField,
  FileCalculation,
  GetComparisonResultsResponse,
  CalculationChangesResponse,
} from '@hcworkspace/building-materials/file-processing/model';

export const updateFileProcessingState = createAction(
  '[FileProcessing Page] Update State',
  props<{ restoredState: FileProcessingState }>()
);
export const resetState = createAction('[FileProcessing Page] Reset State');

export const loadFileProcessingSuccess = createAction(
  '[FileProcessing Page] Load FileProcessing Success',
  props<{ fileProcessing: FileProcessingEntity[] }>()
);
export const loadFileProcessingFailure = createAction(
  '[FileProcessing Page] Load FileProcessing Failure',
  props<{ error: string }>()
);

export const uploadFile = createAction(
  '[FileProcessing Page] Upload File',
  props<{ file: File; metadata: FileMetadata }>()
);
export const uploadFileSuccess = createAction(
  '[FileProcessing Page] Upload File Success',
  props<{ response: FileJob }>()
);
export const uploadFileFailure = createAction('[FileProcessing Page] Upload File Failure', props<{ error: string }>());
export const cancelUpload = createAction('[FileProcessing Page] Cancel Upload');

export const deleteFile = createAction('[FileProcessing Page] Delete File', props<{ id: string }>());
export const deleteFileSuccess = createAction('[FileProcessing Page] Delete File Success');
export const deleteFileFailure = createAction('[FileProcessing Page] Delete File Failure', props<{ error: string }>());

export const loadManufacturers = createAction('[FileProcessing Page] Load Manufacturers');
export const loadManufacturersSuccess = createAction(
  '[FileProcessing Page] Load Manufacturers Success',
  props<{ manufacturers: Manufacturer[] }>()
);
export const loadManufacturersFailure = createAction(
  '[FileProcessing Page] Load Manufacturers Failure',
  props<{ error: string }>()
);

export const saveFileMetadata = createAction(
  '[FileProcessing Page] Save File Metadata',
  props<{ fileId: string; metadata: Partial<FileMetadata> }>()
);
export const saveFileMetadataSuccess = createAction(
  '[FileProcessing Page] Save File Metadata Success',
  props<{ response: FileJob }>()
);
export const saveFileMetadataFailure = createAction(
  '[FileProcessing Page] Save File Metadata Failure',
  props<{ error: string }>()
);

export const getFiles = createAction('[FileProcessing Page] Get Files');
export const getFilesSuccess = createAction('[FileProcessing Page] Get Files Success', props<{ files: FileJob[] }>());
export const getFilesFailure = createAction('[FileProcessing Page] Get Files Failure', props<{ error: string }>());

export const getFile = createAction('[FileProcessing Page] Get File', props<{ fileId: string }>());
export const getFileSuccess = createAction('[FileProcessing Page] Get File Success', props<{ file: FileJob }>());
export const getFileFailure = createAction('[FileProcessing Page] Get File Failure', props<{ error: string }>());

export const getTargetFields = createAction(
  '[FileProcessing Mapping Step Page] Get Target Fields',
  props<{ fileId: string }>()
);
export const getTargetFieldsSuccess = createAction(
  '[FileProcessing Mapping Step Page] Get Target Fields Success',
  props<{ targetFields: TargetField[] }>()
);
export const getTargetFieldsFailure = createAction(
  '[FileProcessing Mapping Step Page] Get Target Fields Failure',
  props<{ error: string }>()
);

export const getFileMapping = createAction(
  '[FileProcessing Mapping Step Page] Get File Mapping',
  props<{ fileId: string }>()
);
export const getFileMappingSuccess = createAction(
  '[FileProcessing Mapping Step Page] Get File Mapping Success',
  props<{ fileMapping: FileMapping }>()
);
export const getFileMappingFailure = createAction(
  '[FileProcessing Mapping Step Page] Get File Mapping Failure',
  props<{ error: string }>()
);

export const clearFileMapping = createAction('[FileProcessing Mapping Step Page] Clear File Mapping');

export const updateMappingRow = createAction(
  '[FileProcessing Mapping Step Page] Update Mapping Row',
  props<{ index: number; changes: Partial<MappingField> }>()
);

export const saveFileMapping = createAction(
  '[FileProcessing Mapping Step Page] Save File Mapping',
  props<{ fileMapping: FileMapping }>()
);
export const saveFileMappingSuccess = createAction(
  '[FileProcessing Mapping Step Page] Save File Mapping Success',
  props<{ fileMapping: FileMapping }>()
);
export const saveFileMappingFailure = createAction(
  '[FileProcessing Mapping Step Page] Save File Mapping Failure',
  props<{ error: string }>()
);

export const saveAndConfirmFileMapping = createAction(
  '[FileProcessing Mapping Step Page] Save And Confirm File Mapping',
  props<{ fileMapping: FileMapping }>()
);
export const confirmSaveFileMappingSuccess = createAction(
  '[FileProcessing Mapping Step Page] Confirm Save File Mapping Success'
);
export const confirmSaveFileMappingFailure = createAction(
  '[FileProcessing Mapping Step Page] Confirm Save File Mapping Failure',
  props<{ error: string }>()
);

export const getCalculations = createAction(
  '[FileProcessing Calculations Step Page] Get Calculations',
  props<{ fileId: string }>()
);
export const getCalculationsSuccess = createAction(
  '[FileProcessing Calculations Step Page] Get Calculations Success',
  props<{ calculations: FileCalculation[]; primaryKeyTargetFields: string[] }>()
);
export const getCalculationsFailure = createAction(
  '[FileProcessing Calculations Step Page] Get Calculations Failure',
  props<{ error: string }>()
);

export const togglePrimaryKeyTargetField = createAction(
  '[FileProcessing Calculations Step] Toggle Primary Key Target Field',
  props<{ targetField: string }>()
);

export const addCalculationRow = createAction(
  '[FileProcessing Calculations Step] Add Calculation Row',
  props<{ calculation: FileCalculation }>()
);

export const removeCalculationRow = createAction(
  '[FileProcessing Calculations Step] Remove Calculation Row',
  props<{ targetField: string }>()
);

export const updateCalculationFormula = createAction(
  '[FileProcessing Calculations Step] Update Calculation Formula',
  props<{ targetField: string; formula: string | null }>()
);

export const confirmCalculations = createAction(
  '[FileProcessing Calculations Step] Confirm Calculations',
  props<{ fileId: string }>()
);
export const confirmCalculationsSuccess = createAction(
  '[FileProcessing Calculations Step Page] Confirm Calculations Success'
);
export const confirmCalculationsFailure = createAction(
  '[FileProcessing Calculations Step Page] Confirm Calculations Failure',
  props<{ error: string }>()
);

export const saveCalculations = createAction(
  '[FileProcessing Calculations Step] Save Calculations',
  props<{ fileId: string; calculations: FileCalculation[]; primaryKeyTargetFields: string[] }>()
);
export const saveCalculationsSuccess = createAction(
  '[FileProcessing Calculations Step Page] Save Calculations Success',
  props<{ calculations: FileCalculation[] }>()
);
export const saveCalculationsFailure = createAction(
  '[FileProcessing Calculations Step Page] Save Calculations Failure',
  props<{ error: string }>()
);

export const getCalculationChanges = createAction(
  '[FileProcessing Calculations Step Page] Get Calculation Changes',
  props<{ fileId: string }>()
);
export const getCalculationChangesSuccess = createAction(
  '[FileProcessing Calculations Step Page] Get Calculation Changes Success',
  props<{ changes: CalculationChangesResponse }>()
);
export const getCalculationChangesFailure = createAction(
  '[FileProcessing Calculations Step Page] Get Calculation Changes Failure',
  props<{ error: string }>()
);

export const getComparisonResults = createAction(
  '[FileProcessing Comparison Step Page] Get Comparison Results',
  props<{ fileId: string; pageNumber: number; pageSize: number; status?: string }>()
);
export const getComparisonResultsSuccess = createAction(
  '[FileProcessing Comparison Step Page] Get Comparison Results Success',
  props<{ results: GetComparisonResultsResponse }>()
);
export const getComparisonResultsFailure = createAction(
  '[FileProcessing Comparison Step Page] Get Comparison Results Failure',
  props<{ error: string }>()
);

export const confirmTransformation = createAction(
  '[FileProcessing Transformation Step Page] Confirm Transformation',
  props<{ fileId: string }>()
);
export const confirmTransformationSuccess = createAction(
  '[FileProcessing Transformation Step Page] Confirm Transformation Success'
);
export const confirmTransformationFailure = createAction(
  '[FileProcessing Transformation Step Page] Confirm Transformation Failure',
  props<{ error: string }>()
);

export const confirmComparison = createAction(
  '[FileProcessing Comparison Step Page] Confirm Comparison',
  props<{ fileId: string }>()
);
export const confirmComparisonSuccess = createAction(
  '[FileProcessing Comparison Step Page] Confirm Comparison Success'
);
export const confirmComparisonFailure = createAction(
  '[FileProcessing Comparison Step Page] Confirm Comparison Failure',
  props<{ error: string }>()
);
export const comparisonApproved = createAction('[FileProcessing Dashboard] Comparison Approved');

export const downloadTransformationErrorReport = createAction(
  '[FileProcessing Transformation Step Page] Download Transformation Error Report',
  props<{ fileId: string }>()
);
export const downloadTransformationErrorReportSuccess = createAction(
  '[FileProcessing Transformation Step Page] Download Transformation Error Report Success'
);
export const downloadTransformationErrorReportFailure = createAction(
  '[FileProcessing Transformation Step Page] Download Transformation Error Report Failure',
  props<{ error: string }>()
);

export const downloadRawFile = createAction(
  '[FileProcessing Dashboard] Download Raw File',
  props<{ fileId: string }>()
);
export const downloadRawFileSuccess = createAction('[FileProcessing Dashboard] Download Raw File Success');
export const downloadRawFileFailure = createAction(
  '[FileProcessing Dashboard] Download Raw File Failure',
  props<{ error: string }>()
);

export const loadUsers = createAction('[FileProcessing Dashboard] Load Users');
export const loadUsersSuccess = createAction(
  '[FileProcessing Dashboard] Load Users Success',
  props<{ users: User[] }>()
);
export const loadUsersFailure = createAction(
  '[FileProcessing Dashboard] Load Users Failure',
  props<{ error: string }>()
);

export const deleteBusinessRule = createAction(
  '[FileProcessing Calculations Step] Delete Business Rule',
  props<{ fileId: string; targetField: string; formula: string }>()
);
export const deleteBusinessRuleSuccess = createAction(
  '[FileProcessing Calculations Step] Delete Business Rule Success'
);
export const deleteBusinessRuleFailure = createAction(
  '[FileProcessing Calculations Step] Delete Business Rule Failure',
  props<{ error: string }>()
);

export const validateFormula = createAction(
  '[Business Rule Sidebar] Validate Formula',
  props<{ formula: string; sourceFields: string[] }>()
);
export const validateFormulaSuccess = createAction(
  '[Business Rule Sidebar] Validate Formula Success',
  props<{ isValid: boolean; errorMessage: string | null }>()
);
export const validateFormulaFailure = createAction(
  '[Business Rule Sidebar] Validate Formula Failure',
  props<{ error: string }>()
);
export const resetFormulaValidation = createAction('[Business Rule Sidebar] Reset Formula Validation');
