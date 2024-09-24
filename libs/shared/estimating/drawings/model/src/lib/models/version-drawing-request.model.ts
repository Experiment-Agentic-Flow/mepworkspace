import { TransformMatrix } from "./drawing-model"

  export interface VersionDrawingRequest {
    correlationId: string;
    originalDrawingId: string;
    originalDrawingName?: string;
    revisedDrawingId: string;   
    matrix?: TransformMatrix;
    estimateId: string;
    completedSuccesfully?: boolean;
}