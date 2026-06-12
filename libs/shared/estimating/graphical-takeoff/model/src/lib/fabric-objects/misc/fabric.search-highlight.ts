import { MiscFabricGroupType } from '../fabric.group-type';

export type FabricSearchHighlight = fabric.Polygon & {
  // groupType is the sole runtime discriminant for this type.
  // fabric.Polygon always sets its own .type to 'polygon' at runtime — do not override
  // it with a TypeScript-only lie that would make type-guard checks silently fail.
  groupType: MiscFabricGroupType.textSearchHighlight;
};
