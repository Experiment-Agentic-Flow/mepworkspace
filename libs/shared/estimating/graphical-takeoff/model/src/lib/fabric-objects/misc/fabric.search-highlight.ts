import { MiscFabricGroupType } from '../fabric.group-type';
import { MiscFabricType } from '../fabric.type';

export type FabricSearchHighlight = fabric.Polygon & {
  // Uses a dedicated MiscFabricType so this type does not collide with AnnotationType.polygon
  // when TypeScript narrows unions by the 'type' discriminant.
  type: MiscFabricType.textSearchHighlight;
  groupType: MiscFabricGroupType.textSearchHighlight;
};
