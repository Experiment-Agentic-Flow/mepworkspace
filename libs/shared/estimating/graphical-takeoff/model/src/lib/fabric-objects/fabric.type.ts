import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricObjectType = AnnotationType | MiscFabricType;

/**
 * types of fabric objects that do not fit into another category (such as AnnotationType)
 */
export enum MiscFabricType {
  group = 'group',
  image = 'image',
  polygonCircle = 'polygonCircle',
  avoidanceAreaCircle = 'avoidanceAreaCircle',
  polygonWorkspaceCircle = 'polygonWorkspaceCircle',
  polyVertex = 'polyVertex',
  text = 'text',
  outline = 'outline',
  selectionRectangle = 'selectionRectangle',
  textSearchHighlight = 'textSearchHighlight',
}
