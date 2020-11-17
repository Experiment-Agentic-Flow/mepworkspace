
export class ConversionRecordPage {
    ConversionId: string;
    Converted: boolean;
    DrawingId: string;
    EstimateId: string;
    Id: string;
    Modified: Date;
    PageNumber: number;
    StorageName: string;
    UserId: string;
}

export class ConversionRecord {
    ConversionId: string;
    DrawingId: string;
    EstimateId: string;
    StorageName: string;
    UserId: string;
    ExpectedPageCount: number;
    FileName: string;
    Id: string;
    Modified: Date;
    Pages: ConversionRecordPage[];
    Started: Date;
}
