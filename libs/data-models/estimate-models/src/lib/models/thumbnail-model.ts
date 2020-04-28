
export interface DrawingView
{
    id: string;
    
    userId: string;

    name: string;

    originalFileName: string;

    imagePath: string;

    thumbnailPath: string;

    estimateId: string;

    scaleId: string;

    rotation: number;

    pageNumber: number;

    order: number;

    createdDate: Date | string;
}
