import { Industry } from '@hcworkspace/shared/estimating/industries/model';

export enum ItemTypeCategory {
  Architectural = 'architectural',
  Electrical = 'electrical',
  Mechanical = 'mechanical',
}

export interface ItemType {
  id: string;
  name: string;
}

export enum ArchitecturalItemTypes {
  wall = 'wall',
  slab = 'slab',
  column = 'column',
  beam = 'beam',
  roof = 'roof',
  door = 'door',
  window = 'window',
  railing = 'railing',
  stair = 'stair',
  rebar = 'rebar',
  room = 'room',
  surface = 'surface',
  objectType = 'objectType',
}

export enum ElectricalItemTypes {
  outletsAndReceptacles = 'outletsAndReceptacles',
  switchesAndSensors = 'switchesAndSensors',
  lightingFixture = 'lightingFixture',
  securityAndFireAlarm = 'securityAndFireAlarm',
  communicationEquipment = 'communicationEquipment',
  motorsAndControls = 'motorsAndControls',
  electricalEquipment = 'electricalEquipment',
  motorizedAndHVACEquipment = 'motorizedAndHVACEquipment',
  powerDistributionEquipment = 'powerDistributionEquipment',
  conduitsAndRaceways = 'conduitsAndRaceways',
}

export enum MechanicalItemTypes {
  pipe = 'pipe',
  pipeFitting = 'pipeFitting',
  duct = 'duct',
  ductFitting = 'ductFitting',
  valve = 'valve',
  damper = 'damper',
  trapsAndDrains = 'trapsAndDrains',
  controlsAndSensors = 'controlsAndSensors',
  plumbingFixture = 'plumbingFixture',
  terminalUnit = 'terminalUnit',
  fireProtectionSystem = 'fireProtectionSystem',
  mechanicalEquipment = 'mechanicalEquipment',
  tanksAndStorage = 'tanksAndStorage',
  insulation = 'insulation',
}

export interface ItemTypeGroup {
  id: string;
  category: string;
  items: ItemType[];
  expanded?: boolean;
  selected?: boolean;
}

/**
 * Returns item type groups filtered by the specified industry.
 *
 * @param industry - The industry identifier to filter item types.
 *                   If `undefined` is passed, returns default Architectural item types only.
 * @returns An array of `ItemTypeGroup` objects relevant to the specified industry.
 *
 * @example
 * // Get item types for Electrical industry
 * const groups = getItemTypeGroupsByIndustry(Industry.Electrical);
 *
 * @example
 * // Get default (Architectural) item types
 * const defaultGroups = getItemTypeGroupsByIndustry(undefined);
 */
const getItemTypeGroupsByIndustry = (industry: string | undefined): ItemTypeGroup[] => {
  const architecturalGroups = createItemTypeGroup(ItemTypeCategory.Architectural, ArchitecturalItemTypes);
  const electricalGroups = createItemTypeGroup(ItemTypeCategory.Electrical, ElectricalItemTypes);
  const mechanicalGroups = createItemTypeGroup(ItemTypeCategory.Mechanical, MechanicalItemTypes);

  switch (industry) {
    case Industry.Electrical:
    case Industry.ICT:
      return [electricalGroups];
    case Industry.Mechanical:
      return [mechanicalGroups];
    case Industry.SheetMetal:
      return [architecturalGroups, mechanicalGroups];
    case Industry.GeneralConstruction:
      return [
        architecturalGroups,
        {
          ...electricalGroups,
          items: electricalGroups.items.filter((item) => item.id !== ElectricalItemTypes.motorizedAndHVACEquipment),
        },
        mechanicalGroups,
      ];
    default:
      return [architecturalGroups];
  }
};

/**
 * Returns a flat array of item type IDs filtered by the specified industry.
 *
 * @param industry - The industry identifier to filter item types.
 *                   If `undefined` is passed, returns default Architectural item type IDs only.
 * @returns An array of item type ID strings relevant to the specified industry.
 *
 * @example
 * // Get item type IDs for Mechanical industry
 * const itemTypeIds = getItemTypesByIndustry(Industry.Mechanical);
 *
 * @example
 * // Get default (Architectural) item type IDs
 * const defaultItemTypeIds = getItemTypesByIndustry(undefined);
 */
export const getItemTypesByIndustry = (industry: string | undefined, includeOtherType = false): string[] => {
  const itemTypeGroups = getItemTypeGroupsByIndustry(industry);
  const flatItemTypeGroups = itemTypeGroups.reduce<string[]>((accumulator, group) => {
    return accumulator.concat(group.items.map((item) => item.id));
  }, []);

  if (includeOtherType) {
    return [OTHER_ITEM_TYPE.id, ...flatItemTypeGroups];
  }

  return flatItemTypeGroups;
};

/** Common "Other" item type added to all industries */
export const OTHER_ITEM_TYPE: ItemType = { id: 'other', name: 'other' };

/**
 * Returns item types based on industry, with "Other" type added at the top.
 *
 * - If the industry has only one item type group, returns a flat `ItemType[]` array with "Other" at top.
 * - If the industry has multiple groups, returns an array with "Other" ItemType first, followed by `ItemTypeGroup[]`.
 *
 * @param industry - The industry identifier to filter item types.
 *                   If `undefined` is passed, returns default Architectural item types.
 * @returns An array of `ItemType` (single group) or `[ItemType, ...ItemTypeGroup[]]` (multiple groups).
 *
 * @example
 * // Single group (Electrical) - returns flat ItemType array
 * const result = getItemTypesOrGroupsByIndustry(Industry.Electrical);
 * // [{ id: 'other', name: 'other' }, { id: 'outletsAndReceptacles', ... }, ...]
 *
 * @example
 * // Multiple groups (GeneralConstruction) - returns Other + ItemTypeGroup array
 * const result = getItemTypesOrGroupsByIndustry(Industry.GeneralConstruction);
 * // [{ id: 'other', name: 'other' }, { category: 'architectural', items: [...] }, { category: 'electrical', items: [...] }, ...]
 */
export const getItemTypesOrGroupsByIndustry = (industry: string | undefined): Array<ItemTypeGroup | ItemType> => {
  const itemTypeGroups = getItemTypeGroupsByIndustry(industry);

  if (itemTypeGroups.length === 1) {
    // Single group: return flat ItemType array with "Other" at top
    return [OTHER_ITEM_TYPE, ...itemTypeGroups[0].items];
  }

  // Multiple groups: return "Other" ItemType at top, followed by ItemTypeGroup array
  return [OTHER_ITEM_TYPE, ...itemTypeGroups];
};

/**
 * Creates an ItemTypeGroup with keys (component will translate reactively)
 */
const createItemTypeGroup = (category: ItemTypeCategory, itemTypes: Record<string, string>): ItemTypeGroup => {
  const items: ItemType[] = Object.keys(itemTypes).map((key) => ({
    id: key,
    name: key, // Return key, component will translate
  }));

  return {
    id: category,
    category, // Return key, component will translate
    items,
    expanded: true,
    selected: true,
  };
};
