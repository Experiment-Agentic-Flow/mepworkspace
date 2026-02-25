import { FreehandHighlighterAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricFreehandHighlighterAnnotation = Omit<
  FabricAnnotationProperties<FreehandHighlighterAnnotation>,
  'highlighterPath'
> &
  fabric.Path;
