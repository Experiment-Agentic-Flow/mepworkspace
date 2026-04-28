import { MiscFabricGroupType } from '../fabric.group-type';

export type FabricSearchHighlight = fabric.Rect & {
  // Explicit 'rect' literal allows TypeScript to narrow this type out of the FabricObject union
  // whenever processors check obj.type === AnnotationType.line/circle/polygon/etc.
  type: 'rect';
  groupType: MiscFabricGroupType.ocrSearchHighlight;
};
