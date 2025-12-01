import { ItemType } from './quantity-takeoff-item-type';

export enum ItemTypeCategory {
  Architectural = 'architectural',
  Electrical = 'electrical',
  Mechanical = 'mechanical'
}


export enum ArchitecturalItemTypes {
  beam = "Beam",
  column = "Column",
  door = "Door",
  objectType = "Object",
  railing = "Railing",
  roof = "Roof",
  room = "Room",
  slab = "Slab",
  stair = "Stair",
  surface = "Surface",
  wall = "Wall",
  window = "Window"
}


export enum ElectricalItemTypes {
  communicationDevice = "Communication Device",
  conduitsAndRaceways = "Conduits and Raceways",
  electricalEquipment = "Electrical Equipment",
  lightingFixture = "Lighting Fixture",
  motorizedAndHVACEquipment = "Motorized and HVAC Equipment",
  motorsAndControls = "Motors and Controls",
  outletsAndReceptacles = "Outlets and Receptacles",
  powerDistributionEquipment = "Power Distribution Equipment",
  securityAndFireAlarm = "Security and Fire Alarm",
  switchesAndSensors = "Switches and Sensors"
}


export enum MechanicalItemTypes {
  controlsAndSensors = "Controls and Sensors",
  dampers = "Damper",
  ductwork = "Ductwork",
  fansAndBlowers = "Fans and Blowers",
  filters = "Filter",
  fireProtectionSystems = "Fire Protection System",
  heatExchanger = "Heat Exchanger",
  insulation = "Insulation",
  mechanicalEquipment = "Mechanical Equipment",
  meter = "Meter",
  pipingSystems = "Piping System",
  plumbingFixture = "Plumbing Fixture",
  pumps = "Pump",
  tanksAndStorage = "Tanks and Storage",
  terminalUnit = "Terminal Unit",
  trapsAndDrains = "Traps and Drains",
  valves = "Valve"
}

export interface ItemTypeGroup {
  category: ItemTypeCategory;
  categoryLabel: string;
  items: ItemType[];
  expanded?: boolean;
  selected?: boolean;
}
