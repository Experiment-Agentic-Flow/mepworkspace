import { TransformMatrix } from "./drawing-model"

  export interface VersionDrawingRequest {
    correlationId: string;
    originalDrawingId: string;
    originalDrawingName?: string;
    revisedDrawingId: string;   
    transformMatrix?: TransformMatrix;
    estimateId: string;
    completedSuccessfully?: boolean;
}