import { Injectable, inject } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { switchMap, catchError, of, map, takeUntil, exhaustMap, concatMap } from 'rxjs';
import * as FileProcessingActions from './file-processing.actions';
import {
  ComparisonProductStatus,
  GetComparisonResultsResponse,
} from '@hcworkspace/building-materials/file-processing/model';
import { FilesService } from '../services/files/files.service';
import { ManufacturersService } from '../services/manufacturers/manufacturers.service';
import { TargetFieldsService } from '../services/target-fields/target-fields.service';
import { MapingsService } from '../services/mappings/mapings.service';
import { CalculationsService } from '../services/calculations/calculations.service';
import { ComparisonResultsService } from '../services/comparison-results/comparison-results.service';
import { TransformationService } from '../services/transformation/transformation.service';
import { UsersService } from '../services/users/users.service';

@Injectable()
export class FileProcessingEffects {
  private readonly actions$ = inject(Actions);
  private readonly filesService = inject(FilesService);
  private readonly manufacturersService = inject(ManufacturersService);
  private readonly targetFieldsService = inject(TargetFieldsService);
  private readonly mapingsService = inject(MapingsService);
  private readonly calculationsService = inject(CalculationsService);
  private readonly comparisonResultsService = inject(ComparisonResultsService);
  private readonly transformationService = inject(TransformationService);
  private readonly usersService = inject(UsersService);

  uploadFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.uploadFile),
      switchMap(({ file, metadata }) => {
        const formData = new FormData();
        formData.append('Attachment', file);
        formData.append('ManufacturerId', metadata.manufacturerId);
        if (metadata.priceEffectiveAt) {
          formData.append('PriceEffectiveAt', metadata.priceEffectiveAt);
        }
        if (metadata.currency) {
          formData.append('Currency', metadata.currency);
        }
        metadata.countries.forEach((c) => formData.append('Countries', c));

        return this.filesService.fileUpload(formData).pipe(
          takeUntil(this.actions$.pipe(ofType(FileProcessingActions.cancelUpload))),
          switchMap((response) =>
            of(FileProcessingActions.uploadFileSuccess({ response }), FileProcessingActions.getFiles())
          ),
          catchError((error) => {
            let errorMessage = 'Upload failed';
            if (error?.status === 409) {
              errorMessage = 'Failed to upload the file. \nFile already exist.';
            }
            return of(FileProcessingActions.uploadFileFailure({ error: errorMessage }));
          })
        );
      })
    )
  );

  deleteFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.deleteFile),
      switchMap(({ id }) =>
        this.filesService.fileDelete(id).pipe(
          map(() => FileProcessingActions.deleteFileSuccess()),
          catchError((error) =>
            of(FileProcessingActions.deleteFileFailure({ error: error?.message ?? 'Delete failed' }))
          )
        )
      )
    )
  );

  loadManufacturers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.loadManufacturers),
      switchMap(() =>
        this.manufacturersService.getManufacturers().pipe(
          map((response) => FileProcessingActions.loadManufacturersSuccess({ manufacturers: response })),
          catchError((error) =>
            of(
              FileProcessingActions.loadManufacturersFailure({
                error: error?.message ?? 'Failed to load manufacturers',
              })
            )
          )
        )
      )
    )
  );

  saveFileMetadata$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.saveFileMetadata),
      concatMap(({ fileId, metadata }) =>
        this.filesService.saveFileMetadata(fileId, metadata).pipe(
          switchMap((response) => of(FileProcessingActions.saveFileMetadataSuccess({ response }))),
          catchError((error) =>
            of(FileProcessingActions.saveFileMetadataFailure({ error: error?.message ?? 'Save file metadata failed' }))
          )
        )
      )
    )
  );

  getFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getFiles),
      switchMap(() =>
        this.filesService.getFiles().pipe(
          map((files) => FileProcessingActions.getFilesSuccess({ files })),
          catchError((error) =>
            of(FileProcessingActions.getFilesFailure({ error: error?.message ?? 'Failed to get files' }))
          )
        )
      )
    )
  );

  getFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getFile),
      switchMap(({ fileId }) =>
        this.filesService.getFile(fileId).pipe(
          map((file) => FileProcessingActions.getFileSuccess({ file })),
          catchError((error) =>
            of(FileProcessingActions.getFileFailure({ error: error?.message ?? 'Failed to get file' }))
          )
        )
      )
    )
  );

  getTargetFields$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getTargetFields),
      switchMap(({ fileId }) =>
        this.targetFieldsService.getTargetFields(fileId).pipe(
          map((targetFields) => FileProcessingActions.getTargetFieldsSuccess({ targetFields })),
          catchError((error) =>
            of(
              FileProcessingActions.getTargetFieldsFailure({
                error: error?.message ?? 'Failed to get target fields',
              })
            )
          )
        )
      )
    )
  );

  getMappingFiles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getFileMapping),
      switchMap(({ fileId }) =>
        this.mapingsService.getFileMapping(fileId).pipe(
          map((fileMapping) => FileProcessingActions.getFileMappingSuccess({ fileMapping })),
          catchError((error) =>
            of(
              FileProcessingActions.getFileMappingFailure({
                error: error?.message ?? 'Failed to get file mapping',
              })
            )
          )
        )
      )
    )
  );

  saveFileMapping$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.saveFileMapping),
      exhaustMap(({ fileMapping }) =>
        this.mapingsService.saveMapping(fileMapping).pipe(
          map((savedFileMapping) => FileProcessingActions.saveFileMappingSuccess({ fileMapping: savedFileMapping })),
          catchError((error) =>
            of(
              FileProcessingActions.saveFileMappingFailure({
                error: error?.error?.title ?? 'Save mapping failed',
              })
            )
          )
        )
      )
    )
  );

  saveAndConfirmFileMapping$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.saveAndConfirmFileMapping),
      exhaustMap(({ fileMapping }) =>
        this.mapingsService.saveMapping(fileMapping).pipe(
          concatMap((savedFileMapping) =>
            this.mapingsService.confirmSaveMapping(savedFileMapping.fileId).pipe(
              map(() => FileProcessingActions.confirmSaveFileMappingSuccess()),
              catchError((error) =>
                of(
                  FileProcessingActions.confirmSaveFileMappingFailure({
                    error: error?.error?.title ?? 'Confirm save failed',
                  })
                )
              )
            )
          ),
          catchError((error) =>
            of(
              FileProcessingActions.saveFileMappingFailure({
                error: error?.error?.title ?? 'Save mapping failed',
              })
            )
          )
        )
      )
    )
  );

  getCalculations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getCalculations),
      switchMap(({ fileId }) =>
        this.calculationsService.getCalculations(fileId).pipe(
          map((response) =>
            FileProcessingActions.getCalculationsSuccess({
              calculations: response.calculations,
              primaryKeyTargetFields: response.primaryKeyTargetFields,
            })
          ),
          catchError((error) =>
            of(
              FileProcessingActions.getCalculationsFailure({
                error: error?.message ?? 'Failed to get calculations',
              })
            )
          )
        )
      )
    )
  );

  saveCalculations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.saveCalculations),
      exhaustMap(({ fileId, calculations, primaryKeyTargetFields }) =>
        this.calculationsService.saveCalculations({ fileId, calculations, primaryKeyTargetFields }).pipe(
          map(() => FileProcessingActions.saveCalculationsSuccess({ calculations })),
          catchError((error) =>
            of(
              FileProcessingActions.saveCalculationsFailure({
                error: error?.message ?? 'Failed to save calculations',
              })
            )
          )
        )
      )
    )
  );

  confirmCalculations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.confirmCalculations),
      exhaustMap(({ fileId }) =>
        this.calculationsService.confirmCalculations(fileId).pipe(
          map(() => FileProcessingActions.confirmCalculationsSuccess()),
          catchError((error) =>
            of(
              FileProcessingActions.confirmCalculationsFailure({
                error: error?.message ?? 'Failed to confirm calculations',
              })
            )
          )
        )
      )
    )
  );

  getCalculationChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getCalculationChanges),
      switchMap(({ fileId }) =>
        this.calculationsService.getCalculationChanges(fileId).pipe(
          map((changes) => FileProcessingActions.getCalculationChangesSuccess({ changes })),
          catchError((error) =>
            of(
              FileProcessingActions.getCalculationChangesFailure({
                error: error?.message ?? 'Failed to get calculation changes',
              })
            )
          )
        )
      )
    )
  );

  getComparisonResults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.getComparisonResults),
      switchMap(({ fileId, pageNumber, pageSize, status }) =>
        this.comparisonResultsService.getComparisonResults({ fileId, pageNumber, pageSize, status }).pipe(
          map((results) =>
            FileProcessingActions.getComparisonResultsSuccess({ results: this.withMockCriticalRows(results) })
          ),
          catchError((error) =>
            of(
              FileProcessingActions.getComparisonResultsFailure({
                error: error?.message ?? 'Failed to get comparison results',
              })
            )
          )
        )
      )
    )
  );

  // TODO: Remove after BE implements critical rows
  private withMockCriticalRows(results: GetComparisonResultsResponse): GetComparisonResultsResponse {
    const firstAttributes = results.products?.items?.[0]?.attributes?.map((a) => ({ ...a, changed: false })) ?? [];
    const mockItems = [
      {
        status: ComparisonProductStatus.Critical,
        changesCount: 0,
        anomalies: ['SourceKeyConflict'],
        sourceConflictGroupId: 'mock-group-1',
        targetConflictGroupId: '',
        attributes: firstAttributes,
      },
      {
        status: ComparisonProductStatus.Critical,
        changesCount: 0,
        anomalies: ['SourceKeyConflict'],
        sourceConflictGroupId: 'mock-group-1',
        targetConflictGroupId: '',
        attributes: firstAttributes,
      },
      {
        status: ComparisonProductStatus.Critical,
        changesCount: 0,
        anomalies: ['TargetKeyConflict'],
        sourceConflictGroupId: '',
        targetConflictGroupId: 'mock-group-2',
        attributes: firstAttributes,
      },
      {
        status: ComparisonProductStatus.Critical,
        changesCount: 0,
        anomalies: ['TargetKeyConflict'],
        sourceConflictGroupId: '',
        targetConflictGroupId: 'mock-group-2',
        attributes: firstAttributes,
      },
      {
        status: ComparisonProductStatus.Critical,
        changesCount: 0,
        anomalies: ['SourceKeyConflict', 'TargetKeyConflict'],
        sourceConflictGroupId: '',
        targetConflictGroupId: 'mock-group-3',
        attributes: firstAttributes,
      },
      {
        status: ComparisonProductStatus.Critical,
        changesCount: 0,
        anomalies: ['SourceKeyConflict', 'TargetKeyConflict'],
        sourceConflictGroupId: '',
        targetConflictGroupId: 'mock-group-3',
        attributes: firstAttributes,
      },
    ];
    return {
      ...results,
      summary: { ...results.summary, criticalProducts: 3 },
      products: {
        ...results.products,
        items: [...(results.products?.items ?? []), ...mockItems],
        totalItems: (results.products?.totalItems ?? 0) + 3,
        itemCount: (results.products?.itemCount ?? 0) + 3,
      },
    };
  }

  confirmTransformation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.confirmTransformation),
      exhaustMap(({ fileId }) =>
        this.transformationService.confirmTransformation(fileId).pipe(
          map(() => FileProcessingActions.confirmTransformationSuccess()),
          catchError((error) =>
            of(
              FileProcessingActions.confirmTransformationFailure({
                error: error?.message ?? 'Failed to confirm transformation',
              })
            )
          )
        )
      )
    )
  );

  confirmComparison$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.confirmComparison),
      exhaustMap(({ fileId }) =>
        this.comparisonResultsService.confirmComparison(fileId).pipe(
          map(() => FileProcessingActions.confirmComparisonSuccess()),
          catchError((error) =>
            error?.status === 504
              ? of(FileProcessingActions.confirmComparisonSuccess())
              : of(
                  FileProcessingActions.confirmComparisonFailure({
                    error: error?.message ?? 'Failed to confirm comparison',
                  })
                )
          )
        )
      )
    )
  );

  downloadTransformationErrorReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.downloadTransformationErrorReport),
      exhaustMap(({ fileId }) =>
        this.transformationService.downloadTransformationErrorReport(fileId).pipe(
          map((response) => {
            const blob = response.body;
            if (blob) {
              const contentDisposition = response.headers.get('content-disposition');
              const filename =
                this.getFileNameFromDisposition(contentDisposition) ?? `transformation-errors-${fileId}.xlsx`;
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = filename;
              link.click();
              window.URL.revokeObjectURL(url);
            }
            return FileProcessingActions.downloadTransformationErrorReportSuccess();
          }),
          catchError((error) =>
            of(
              FileProcessingActions.downloadTransformationErrorReportFailure({
                error: error?.message ?? 'Failed to download transformation error report',
              })
            )
          )
        )
      )
    )
  );

  downloadRawFile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.downloadRawFile),
      exhaustMap(({ fileId }) =>
        this.filesService.downloadRawFile(fileId).pipe(
          map((response) => {
            const blob = response.body;
            if (blob) {
              const contentDisposition = response.headers.get('content-disposition');
              const filename = this.getFileNameFromDisposition(contentDisposition) ?? `raw-file-${fileId}`;
              const url = window.URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = filename;
              link.click();
              window.URL.revokeObjectURL(url);
            }
            return FileProcessingActions.downloadRawFileSuccess();
          }),
          catchError((error) =>
            of(
              FileProcessingActions.downloadRawFileFailure({
                error: error?.message ?? 'Failed to download raw file',
              })
            )
          )
        )
      )
    )
  );

  private getFileNameFromDisposition(disposition: string | null): string | null {
    if (!disposition) {
      return null;
    }
    const utf8Match = disposition.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
    if (utf8Match?.[1]) {
      try {
        return decodeURIComponent(utf8Match[1]);
      } catch {
        return null;
      }
    }
    return null;
  }

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.loadUsers),
      switchMap(() =>
        this.usersService.getUsers().pipe(
          map((users) => FileProcessingActions.loadUsersSuccess({ users })),
          catchError((error) =>
            of(FileProcessingActions.loadUsersFailure({ error: error?.message ?? 'Failed to load users' }))
          )
        )
      )
    )
  );

  deleteBusinessRule$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.deleteBusinessRule),
      exhaustMap(({ fileId, targetField, formula }) =>
        this.calculationsService.deleteBusinessRule(fileId, targetField, formula).pipe(
          map(() => FileProcessingActions.deleteBusinessRuleSuccess()),
          catchError((error) =>
            of(
              FileProcessingActions.deleteBusinessRuleFailure({
                error: error?.message ?? 'Failed to delete business rule',
              })
            )
          )
        )
      )
    )
  );

  validateFormula$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FileProcessingActions.validateFormula),
      switchMap(({ formula, sourceFields }) =>
        this.calculationsService.validateFormula({ formula, sourceFields }).pipe(
          map((response) =>
            FileProcessingActions.validateFormulaSuccess({
              isValid: response.isValid,
              errorMessage: response.errorMessage,
            })
          ),
          catchError((error) =>
            of(
              FileProcessingActions.validateFormulaFailure({
                error: error?.message ?? 'Validation service unavailable',
              })
            )
          )
        )
      )
    )
  );
}
