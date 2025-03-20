import { TransformMatrix } from "./drawing-model";

export interface DrawingOverlay {
    id: string;
    name: string;
    estimateId: string;
    initialDrawingId: string;
    initialDrawingPath: string;
    initialDrawingMatrix?: TransformMatrix; // Necessary at all?
    initialDrawingColor?: string;
    initialDrawingTransparency?: number; // ranges from 0 to 100
    revisedDrawingId: string;
    revisedDrawingPath: string;
    revisedDrawingMatrix?: TransformMatrix;
    revisedDrawingColor?: string;
    revisedDrawingTransparency?: number; // ranges from 0 to 100
    initialDrawingRotation?: number;
}