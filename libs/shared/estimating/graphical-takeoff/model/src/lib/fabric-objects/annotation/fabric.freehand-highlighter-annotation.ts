import { FreehandHighlighterAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricFreehandHighlighterAnnotation = Omit<
  UngroupedAnnotation<FreehandHighlighterAnnotation>,
  'highlighterPath'
> &
  fabric.Path;
