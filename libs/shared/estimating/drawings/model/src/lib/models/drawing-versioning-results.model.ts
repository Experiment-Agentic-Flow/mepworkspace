import { TransformMatrix } from "./drawing-model";
import { DrawingVersioningFailure } from "./drawing-versioning-failure.model";

export interface DrawingVersioningResults {
    correlationId: string;
    totalSuccesses: number;
    totalFailures: number;
    failures: DrawingVersioningFailure[];
}