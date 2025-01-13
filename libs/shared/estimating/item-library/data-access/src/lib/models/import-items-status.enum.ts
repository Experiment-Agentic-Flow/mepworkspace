export enum ImportItemsStatus {
    awaitingFileUpload = 0,
    fileUploadCompleted = 1,
    fileExtractionInProgress = 2,
    collectionExtractionInProgress = 3,
    collectionExtracted = 4,
    fileExtractionCompleted = 5,
    fileExtractionFailed = 6,
    dataStagingInProgress = 7,
    dataStagingFailed = 8,
    dataStaged = 9,
    confirmingImport = 10,
    confirmingImportFailed = 11,
    importSuccess = 12,
    dataAlreadyExtracted = 13,
    importCancelling = 14
}
