import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { Store, StoreModule } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';

import {
  CreateExportError,
  Export,
  ExportFileStatus,
  ExportParameters,
  FieldSet,
  FileGenerationEntity,
  Format,
  Manufacturer,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials-publications/file-generation/tokens';
import * as FileGenerationActions from './file-generation.actions';
import { FileGenerationEffects } from './file-generation.effects';
import { FileGenerationFacade } from './file-generation.facade';
import { FILE_GENERATION_FEATURE_KEY, FileGenerationState, fileGenerationReducer } from './file-generation.reducer';

interface TestSchema {
  fileGeneration: FileGenerationState;
}

describe('FileGenerationFacade', () => {
  let facade: FileGenerationFacade;
  let store: Store<TestSchema>;
  const createExportEntity = (id: string, fileName = ''): Export => ({
    id,
    publicationType: 'ED',
    section: 'Section A',
    page: '1',
    manufacturerName: 'Manufacturer A',
    manufacturerUCC: 'UCC-A',
    tscZone: 'TSC-A',
    cancelDate: '2026-03-24',
    status: ExportFileStatus.Ready,
    changes: false,
    createdAt: '2026-03-24T00:00:00Z',
    createdByName: 'User A',
    formatName: 'Format A',
    fieldSetName: 'Field Set A',
    fileName,
  });
  const createFileGenerationEntity = (id: string, name = ''): FileGenerationEntity => ({
    id,
    name: name || `name-${id}`,
  });
  const publicationTypes: PublicationType[] = [
    {
      publicationKey: 1,
      shortName: 'ED',
      name: 'Electrical Distributor Price Directory',
    },
    {
      publicationKey: 2,
      shortName: 'ES',
      name: 'Electrical Supplies Price Directory',
    },
  ];
  const manufacturers: Manufacturer[] = [
    {
      docSelectKey: 1,
      publicationKey: 1,
      publicationType: 'ED',
      formatName: 'Format A',
      formatId: 1,
      fieldSetName: 'Field Set A',
      fieldSetId: 1,
      section: 'Section A',
      page: '1',
      manufacturerName: 'Manufacturer A',
      subtitle: 'Subtitle A',
      manufacturerUCC: 'UCC-A',
      tscZone: 'TSC-A',
      manufacturerZone: 'MFG-A',
      issueDate: '2026-03-24',
    },
  ];

  describe('used in NgModule', () => {
    beforeEach(() => {
      jest.resetAllMocks();

      @NgModule({
        imports: [
          StoreModule.forFeature(FILE_GENERATION_FEATURE_KEY, fileGenerationReducer),
          EffectsModule.forFeature([FileGenerationEffects]),
        ],
        providers: [FileGenerationFacade],
      })
      class CustomFeatureModule {}

      @NgModule({
        imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), CustomFeatureModule],
      })
      class RootModule {}
      TestBed.configureTestingModule({
        imports: [RootModule],
        providers: [{ provide: CONTENT_BASE_URI, useValue: 'url' }],
      });

      store = TestBed.inject(Store);
      facade = TestBed.inject(FileGenerationFacade);
    });

    it('loadAll() should return empty list with loaded == true', async () => {
      let list = await firstValueFrom(facade.allFileGeneration$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      facade.init();

      list = await firstValueFrom(facade.allFileGeneration$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(true);
    });

    it('allFileGeneration$ should return the loaded list; and loaded flag == true', async () => {
      let list = await firstValueFrom(facade.allFileGeneration$);
      let isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);

      store.dispatch(
        FileGenerationActions.loadFileGenerationSuccess({
          fileGeneration: [createFileGenerationEntity('AAA'), createFileGenerationEntity('BBB')],
        })
      );

      list = await firstValueFrom(facade.allFileGeneration$);
      isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
    });

    it('should return undefined for selectedFileGeneration$ when no entity is selected', async () => {
      const selected = await firstValueFrom(facade.selectedFileGeneration$);

      expect(selected).toBeUndefined();
    });

    it('should return the selected entity when selectedId is set', async () => {
      const entities = [createFileGenerationEntity('AAA', 'Entity A'), createFileGenerationEntity('BBB', 'Entity B')];

      store.dispatch(FileGenerationActions.loadFileGenerationSuccess({ fileGeneration: entities }));

      store.dispatch(
        FileGenerationActions.updateFileGenerationState({
          restoredState: { selectedId: 'AAA' } as any,
        })
      );

      const selected = await firstValueFrom(facade.selectedFileGeneration$);

      expect(selected).toBeDefined();
      expect(selected?.id).toBe('AAA');
      expect(selected?.name).toBe('Entity A');
    });

    it('should dispatch fileGenerationInit action when init() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.init();

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.fileGenerationInit());
    });

    it('should dispatch loadPublicationTypes action when getPublicationTypes() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getPublicationTypes();

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.loadPublicationTypes());
    });

    it('should dispatch loadExports action when getExports() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getExports();

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.loadExports());
    });

    it('should dispatch loadExport action when getExport() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const exportId = 'export-123';

      facade.getExport(exportId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.loadExport({ exportId }));
    });

    it('should dispatch loadManufacturers action when getManufacturers() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const publicationKey = 1;

      facade.getManufacturers(publicationKey);

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.loadManufacturers({ publicationKey }));
    });

    it('should dispatch loadFormats action when getFormats() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getFormats();

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.loadFormats());
    });

    it('should dispatch loadFieldSets action when getFieldSets() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.getFieldSets();

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.loadFieldSets());
    });

    it('should dispatch createExport action when createExport() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const exportData = {
        selectionId: 1,
        manufacturerName: 'Test Manufacturer',
        publicationType: 'ED',
        formatId: 1,
        fieldSetId: 1,
        manufacturerUCC: '12345',
        cancelDate: '03/30/2026',
      } as ExportParameters;

      facade.createExport(exportData);

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.createExport({ exportData }));
    });

    it('should dispatch resetCreateExportError action when resetCreateExportError() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      facade.resetCreateExportError();

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.resetCreateExportError());
    });

    it('should dispatch downloadFile action when downloadFile() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const exportId = 'export-123';
      const fileName = 'ED_Export_File.pdf';

      facade.downloadFile(exportId, fileName);

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.downloadFile({ exportId, fileName }));
    });

    it('should dispatch deleteExport action when deleteExport() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const exportId = 'export-123';

      facade.deleteExport(exportId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.deleteExport({ exportId }));
    });

    it('should handle loadFileGenerationFailure action', async () => {
      store.dispatch(FileGenerationActions.loadFileGenerationFailure({ error: 'Test error' }));

      const isLoaded = await firstValueFrom(facade.loaded$);

      expect(isLoaded).toBe(false);
    });

    it('should reset state when resetState action is dispatched', async () => {
      store.dispatch(
        FileGenerationActions.loadFileGenerationSuccess({
          fileGeneration: [createFileGenerationEntity('AAA'), createFileGenerationEntity('BBB')],
        })
      );

      let list = await firstValueFrom(facade.allFileGeneration$);
      expect(list.length).toBe(2);

      store.dispatch(FileGenerationActions.resetState());

      list = await firstValueFrom(facade.allFileGeneration$);
      const isLoaded = await firstValueFrom(facade.loaded$);

      expect(list.length).toBe(0);
      expect(isLoaded).toBe(false);
    });

    it('should update state when updateFileGenerationState action is dispatched', async () => {
      const entities = [createFileGenerationEntity('AAA'), createFileGenerationEntity('BBB')];

      store.dispatch(
        FileGenerationActions.updateFileGenerationState({
          restoredState: {
            ids: ['AAA', 'BBB'],
            entities: {
              AAA: entities[0],
              BBB: entities[1],
            },
            loaded: true,
            selectedId: 'AAA',
          } as any,
        })
      );

      const list = await firstValueFrom(facade.allFileGeneration$);
      const isLoaded = await firstValueFrom(facade.loaded$);
      const selected = await firstValueFrom(facade.selectedFileGeneration$);

      expect(list.length).toBe(2);
      expect(isLoaded).toBe(true);
      expect(selected?.id).toBe('AAA');
    });

    it('publicationTypes$ should return null before publication types are loaded and then emit the loaded list', async () => {
      let result = await firstValueFrom(facade.publicationTypes$);
      expect(result).toBeNull();

      store.dispatch(FileGenerationActions.loadPublicationTypesSuccess({ publicationTypes }));

      result = await firstValueFrom(facade.publicationTypes$);
      expect(result).toEqual(publicationTypes);
    });

    it('publicationTypes$ should return empty list after loadPublicationTypesFailure', async () => {
      store.dispatch(FileGenerationActions.loadPublicationTypesSuccess({ publicationTypes }));

      let result = await firstValueFrom(facade.publicationTypes$);
      expect(result).toEqual(publicationTypes);

      store.dispatch(FileGenerationActions.loadPublicationTypesFailure({ error: 'Publication type error' }));

      result = await firstValueFrom(facade.publicationTypes$);
      expect(result).toEqual([]);
    });

    it('manufacturers$ should return null before manufacturers are loaded and then emit the loaded list', async () => {
      let result = await firstValueFrom(facade.manufacturers$);
      expect(result).toBeNull();

      store.dispatch(FileGenerationActions.loadManufacturersSuccess({ manufacturers }));

      result = await firstValueFrom(facade.manufacturers$);
      expect(result).toEqual(manufacturers);
    });

    it('manufacturers$ should return empty list after loadManufacturersFailure', async () => {
      store.dispatch(FileGenerationActions.loadManufacturersSuccess({ manufacturers }));

      let result = await firstValueFrom(facade.manufacturers$);
      expect(result).toEqual(manufacturers);

      store.dispatch(FileGenerationActions.loadManufacturersFailure({ error: 'Manufacturers error' }));

      result = await firstValueFrom(facade.manufacturers$);
      expect(result).toEqual([]);
    });

    it('formats$ should return null before formats are loaded and then emit the loaded list', async () => {
      const formats: Format[] = [
        { key: 1, name: 'ED General' },
        { key: 2, name: 'ES General' },
      ];

      let result = await firstValueFrom(facade.formats$);
      expect(result).toBeNull();

      store.dispatch(FileGenerationActions.loadFormatsSuccess({ formats }));

      result = await firstValueFrom(facade.formats$);
      expect(result).toEqual(formats);
    });

    it('formats$ should return empty list after loadFormatsFailure', async () => {
      const formats: Format[] = [{ key: 1, name: 'ED General' }];

      store.dispatch(FileGenerationActions.loadFormatsSuccess({ formats }));

      let result = await firstValueFrom(facade.formats$);
      expect(result).toEqual(formats);

      store.dispatch(FileGenerationActions.loadFormatsFailure({ error: 'Formats error' }));

      result = await firstValueFrom(facade.formats$);
      expect(result).toEqual([]);
    });

    it('fieldSets$ should return null before field sets are loaded and then emit the loaded list', async () => {
      const fieldSets: FieldSet[] = [
        { key: 1, name: 'ED General' },
        { key: 2, name: 'ES General' },
      ];

      let result = await firstValueFrom(facade.fieldSets$);
      expect(result).toBeNull();

      store.dispatch(FileGenerationActions.loadFieldSetsSuccess({ fieldSets }));

      result = await firstValueFrom(facade.fieldSets$);
      expect(result).toEqual(fieldSets);
    });

    it('fieldSets$ should return empty list after loadFieldSetsFailure', async () => {
      const fieldSets: FieldSet[] = [{ key: 1, name: 'ED General' }];

      store.dispatch(FileGenerationActions.loadFieldSetsSuccess({ fieldSets }));

      let result = await firstValueFrom(facade.fieldSets$);
      expect(result).toEqual(fieldSets);

      store.dispatch(FileGenerationActions.loadFieldSetsFailure({ error: 'FieldSets error' }));

      result = await firstValueFrom(facade.fieldSets$);
      expect(result).toEqual([]);
    });

    it('isDownloading$ should return true or false based on download state', async () => {
      let result = await firstValueFrom(facade.isDownloading$);
      expect(result).toBe(false);

      store.dispatch(FileGenerationActions.downloadFile({ exportId: 'export-1', fileName: 'file.pdf' }));

      result = await firstValueFrom(facade.isDownloading$);
      expect(result).toBe(true);

      store.dispatch(FileGenerationActions.downloadFileSuccess());

      result = await firstValueFrom(facade.isDownloading$);
      expect(result).toBe(false);
    });

    it('isFailedToDownloadFile$ should return true after download failure', async () => {
      let result = await firstValueFrom(facade.isFailedToDownloadFile$);
      expect(result).toBe(false);

      store.dispatch(FileGenerationActions.downloadFileFailure({ error: 'Unable to download file' }));

      result = await firstValueFrom(facade.isFailedToDownloadFile$);
      expect(result).toBe(true);
    });

    it('should dispatch mergeExport action when mergeExport() is called', () => {
      const dispatchSpy = jest.spyOn(store, 'dispatch');
      const exportId = 'export-123';

      facade.mergeExport(exportId);

      expect(dispatchSpy).toHaveBeenCalledWith(FileGenerationActions.mergeExport({ exportId }));
    });

    it('createExportError$ should return error after createExportFailure and null after resetCreateExportError', async () => {
      const createExportError: CreateExportError = {
        errorMessage: 'Unable to create export',
      };

      store.dispatch(FileGenerationActions.createExportFailure({ error: createExportError }));

      let result = await firstValueFrom(facade.createExportError$);
      expect(result).toEqual(createExportError);

      store.dispatch(FileGenerationActions.resetCreateExportError());

      result = await firstValueFrom(facade.createExportError$);
      expect(result).toBeNull();
    });
  });
});
