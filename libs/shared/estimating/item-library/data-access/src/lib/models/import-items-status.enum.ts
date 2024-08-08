export enum ImportItemsStatus {
    awaitingFileUpload = 0,
    fileUploadCompleted = 1,
    fileExtractionInProgress = 2,
    collectionExtracted = 3,
    fileExtractionCompleted = 4,
    fileExtractionFailed = 5,
    dataMigrationInProgress = 6,
    dataMigrationFailed = 7,
    awaitingConfirmation = 8,
    finalizingMigration = 9,
    finalizingMigrationFailed = 10,
    migrationFinalized = 11
}
