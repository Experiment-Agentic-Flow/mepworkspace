export interface ConversionResult {
    conversionId: string,
    converted: boolean,
    drawingId: string,
    estimateId: string,
    expectedPageCount: number,
    fileName: string,
    id: string,
    modified: Date,
    pageCount: number,
    pages: Page[],
    started: Date,
    storageName: string,
    totalConversionSeconds: number,
    userId: string
}

export interface Page {
    conversionId: string,
    converted: boolean,
    drawingId: string,
    estimateId: string,
    id: string,
    modified: Date,
    pageNumber: number,
    storageName: string,
    userId: string
}