export interface CountResult {
    counted: number;
    totalCount: number;
}

export interface MultiPageRunProperties {
    multiPageId: string;
    countDetail: CountResult;
    segmentDetail: CountResult;
    totalLength: number;
}