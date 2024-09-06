import { TransformMatrix } from "./drawing-model";

export interface DrawingVersioningFailure {
    correlationId: string;
    originalDrawingId: string;
    originalDrawingName?: string;
    revisedDrawingId: string;
    estimateId: string;
}