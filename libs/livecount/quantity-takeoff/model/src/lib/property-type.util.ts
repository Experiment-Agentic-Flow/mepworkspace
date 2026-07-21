import { Model3D, PropertyType } from '@hcworkspace/livecount/models/model';

/**
 * Resolves a property's type by checking custom properties first,
 * then searching the active properties of the matching 3D model
 * (matched via the model id suffix embedded in the key).
 */
export function getPropertyTypeFromPropertyKey(
  key: string,
  modelsList: Model3D[],
  customProperties: { id?: string; propertyType: PropertyType }[]
): PropertyType | undefined {
  const customProp = customProperties.find((cp) => cp.id === key);
  if (customProp) {
    return customProp.propertyType;
  }

  let activePropsInfo: Model3D | undefined;
  let jobModelId: string | undefined;

  for (const model of modelsList) {
    if (key.includes(model.id)) {
      jobModelId = model.id;
      activePropsInfo = model;
      break;
    }
  }

  if (!jobModelId || !activePropsInfo) {
    return undefined;
  }

  const suffix = `_${jobModelId}`;
  const strippedKey = key.endsWith(suffix) ? key.split(suffix)[0] : key;

  if (strippedKey.includes(',')) {
    const [propertyName, pSetName] = strippedKey.split(',');
    const psetDef = activePropsInfo.activeProperties.find(
      (def) => def.propertyName === propertyName && def.pSetName === pSetName
    );
    return psetDef?.propertyType;
  }

  const propDef = activePropsInfo.activeProperties.find((def) => def.propertyName === strippedKey);
  return propDef?.propertyType;
}

/**
 * Returns true for Length/Area/Volume/Count measure types and the literal 'count' field.
 */
export function isQuantitativeProperty(propertyType: PropertyType | undefined, propertyName: string): boolean {
  return (
    propertyType === PropertyType.LengthMeasure ||
    propertyType === PropertyType.AreaMeasure ||
    propertyType === PropertyType.VolumeMeasure ||
    propertyType === PropertyType.Count ||
    propertyName === 'count'
  );
}
