export enum ImportItemsStatus {
    awaitingFileUpload = 0,
    fileUploadCompleted = 1,
    fileExtractionInProgress = 2,
    collectionExtracted = 3,
    fileExtractionCompleted = 4,
    fileExtractionFailed = 5,
    dataStagingInProgress = 6,
    dataStagingFailed = 7,
    dataStaged = 8,
    confirmingImport = 9,
    confirmingImportFailed = 10,
    importSuccess = 11,
    dataAlreadyExtracted = 12,
    importCancelling = 13
}
