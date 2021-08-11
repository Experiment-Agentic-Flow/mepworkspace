export class ConversionResult {
    conversionId: string;
    converted: boolean;
    drawingId: string;
    estimateId: string;
    expectedPageCount: number;
    fileName: string;
    id: string;
    modified: Date;
    pageCount: number;
    pages: Page[] = [];
    started: Date;
    storageName: string;
    totalConversionSeconds: number;
    userId: string

    constructor(conversionId: string) {
        this.conversionId = conversionId;
    }
}

export interface Page {
    conversionId: string,
    converted: boolean,
    drawingId: string,
    estimateId: string,
    expectedPages: number;
    id: string,
    uploaded: Date,
    modified: Date,
    pageNumber: number,
    storageName: string,
    userId: string,
    fileName: string
}