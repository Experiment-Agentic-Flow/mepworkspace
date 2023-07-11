import { FabricAnnotation } from './annotation/fabric.annotation';

export type FabricObject = FabricAnnotation;

type FilteredUnion<T, K extends string> = T extends { [Key in K]?: any } ? T : never;
/**
 * Utility type to filter the FabricObject union to only those types that define the property given by key.
 */
export type FabricObjectWith<TKey extends string, TFabricObject extends FabricObject = FabricObject> = FilteredUnion<
  TFabricObject,
  TKey
>;
