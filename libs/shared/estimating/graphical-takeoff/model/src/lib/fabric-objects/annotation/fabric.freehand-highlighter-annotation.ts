import { FreehandHighlighterAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricFreehandHighlighterAnnotation = UngroupedAnnotation<FreehandHighlighterAnnotation> & fabric.Path;
