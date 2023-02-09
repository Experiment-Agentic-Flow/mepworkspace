import { TransformMatrix } from "./drawing-model";

export interface DrawingOverlay {
    id: string;
    name: string;
    estimateId: string;
    initialDrawingId: string;
    initialDrawingPath: string;
    initialDrawingMatrix?: TransformMatrix; // Necessary at all?
    initialDrawingColor?: string;
    revisedDrawingId: string;
    revisedDrawingPath: string;
    revisedDrawingMatrix?: TransformMatrix;
    revisedDrawingColor?: string;

}