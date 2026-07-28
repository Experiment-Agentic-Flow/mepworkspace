import {
  ArchitecturalItemTypes,
  ElectricalItemTypes,
  MechanicalItemTypes,
} from './quantity-takeoff-item-type-category';

const architecturalMap = new Map<ArchitecturalItemTypes, string[]>([
  [ArchitecturalItemTypes.beam, ['IfcBeam', 'IfcMember']],
  [ArchitecturalItemTypes.column, ['IfcColumn', 'IfcPile']],
  [ArchitecturalItemTypes.door, ['IfcDoor']],
  [
    ArchitecturalItemTypes.objectType,
    [
      'IfcBuildingElement',
      'IfcBuildingElementComponent',
      'IfcBuildingElementProxy',
      'IfcCovering',
      'IfcFooting',
      'IfcFurnishingElement',
      'IfcFurniture',
      'IfcMechanicalFastener',
      'IfcSystemFurnitureElement',
      'IfcTransportElement',
    ],
  ],
  [ArchitecturalItemTypes.railing, ['IfcRailing']],
  [ArchitecturalItemTypes.roof, ['IfcRoof']],
  [ArchitecturalItemTypes.room, ['IfcSpace']],
  [ArchitecturalItemTypes.slab, ['IfcSlab', 'IfcPlate', 'IfcRamp', 'IfcRampFlight']],
  [ArchitecturalItemTypes.stair, ['IfcStair', 'IfcStairFlight']],
  [ArchitecturalItemTypes.rebar, ['IfcReinforcingBar']],
  [ArchitecturalItemTypes.surface, ['IfcGeographicElement', 'IfcSite']],
  [ArchitecturalItemTypes.wall, ['IfcWall', 'IfcWallStandardCase']],
  [ArchitecturalItemTypes.window, ['IfcWindow']],
]);

const electricalMap = new Map<ElectricalItemTypes, string[]>([
  [
    ElectricalItemTypes.conduitsAndRaceways,
    ['IfcCableCarrierSegment', 'IfcCableCarrierFitting', 'IfcCableSegment', 'IfcCableFitting'],
  ],
  [ElectricalItemTypes.lightingFixture, ['IfcLightFixture']],
  [ElectricalItemTypes.outletsAndReceptacles, ['IfcOutlet', 'IfcJunctionBox']],
  [ElectricalItemTypes.switchesAndSensors, ['IfcSwitchingDevice', 'IfcSensor']],
  [ElectricalItemTypes.powerDistributionEquipment, ['IfcElectricDistributionBoard', 'IfcTransformer']],
  [ElectricalItemTypes.securityAndFireAlarm, ['IfcAlarm']],
  [
    ElectricalItemTypes.electricalEquipment,
    ['IfcElectricalElement', 'IfcEnergyConversionDevice', 'IfcBattery', 'IfcElectricAppliance'],
  ],
  [
    ElectricalItemTypes.motorsAndControls,
    [
      'IfcElectricMotor',
      'IfcElectricMotorStarter',
      'IfcMotorControlCenter',
      'IfcElectricMotorConnection',
      'IfcControlPanel',
      'IfcRelControls',
      'IfcProtectiveDevice',
      'IfcFlowController',
    ],
  ],
  [
    ElectricalItemTypes.motorizedAndHVACEquipment,
    ['IfcBoiler', 'IfcChiller', 'IfcFan', 'IfcPump', 'IfcCoolingTower', 'IfcAirHandlingUnit', 'IfcUnitaryEquipment'],
  ],
  [ElectricalItemTypes.communicationEquipment, ['IfcCommunicationAppliance', 'IfcAudioVisualAppliance']],
]);

const mechanicalMap = new Map<MechanicalItemTypes, string[]>([
  [MechanicalItemTypes.duct, ['IfcDuctSegment']],
  [MechanicalItemTypes.ductFitting, ['IfcDuctFitting']],
  [MechanicalItemTypes.pipe, ['IfcPipeSegment']],
  [MechanicalItemTypes.pipeFitting, ['IfcPipeFitting']],
  [
    MechanicalItemTypes.mechanicalEquipment,
    [
      'IfcMechanicalEquipment',
      'IfcUnitaryEquipment',
      'IfcAirTerminalBox',
      'IfcAirHandlingUnit',
      'IfcFan',
      'IfcPump',
      'IfcCompressor',
      'IfcEngine',
      'IfcBoiler',
      'IfcSpaceHeater',
      'IfcChiller',
      'IfcCoolingTower',
      'IfcHeatExchanger',
      'IfcAirToAirHeatRecovery',
      'IfcSolarDevice',
      'IfcBurner',
      'IfcEvaporator',
      'IfcEvaporativeCooler',
      'IfcCondenser',
      'IfcHumidifier',
      'IfcCoil',
      'IfcAirTerminalBox',
      'IfcUnitaryControlElement',
      'IfcFlowTreatmentDevice',
      'IfcFilter',
      'IfcDuctSilencer',
      'IfcInterceptor',
      'IfcFlowMeter',
      'IfcFlowInstrument',
    ],
  ],
  [MechanicalItemTypes.plumbingFixture, ['IfcSanitaryTerminal']],
  [MechanicalItemTypes.terminalUnit, ['IfcFlowTerminal', 'IfcAirTerminal']],
  [
    MechanicalItemTypes.controlsAndSensors,
    ['IfcDistributionControlElement', 'IfcActuator', 'IfcController', 'IfcSensor'],
  ],
  [MechanicalItemTypes.trapsAndDrains, ['IfcWasteTerminal']],
  [MechanicalItemTypes.valve, ['IfcValve']],
  [MechanicalItemTypes.damper, ['IfcDamper']],
  [MechanicalItemTypes.tanksAndStorage, ['IfcFlowStorageDevice', 'IfcTank', 'IfcExpansionVessel']],
  [MechanicalItemTypes.fireProtectionSystem, ['IfcFireSuppressionTerminal']],
  [MechanicalItemTypes.insulation, ['IfcCovering']],
]);

export const getIfcClassNamesMapByItemTypes = (itemTypes: Array<string>): Map<string, Array<string>> => {
  const ifcClassToItemTypesMap = new Map<string, Array<string>>();

  for (const itemType of itemTypes) {
    let ifcClassNames: string[] | undefined;

    // Check Architectural
    ifcClassNames = architecturalMap.get(itemType as ArchitecturalItemTypes);
    if (!ifcClassNames) {
      // Check Electrical
      ifcClassNames = electricalMap.get(itemType as ElectricalItemTypes);
    }
    if (!ifcClassNames) {
      // Check Mechanical
      ifcClassNames = mechanicalMap.get(itemType as MechanicalItemTypes);
    }

    for (const ifcClassName of ifcClassNames) {
      const existingItemTypes = ifcClassToItemTypesMap.get(ifcClassName.toLocaleLowerCase());
      if (existingItemTypes) {
        existingItemTypes.push(itemType);
      } else {
        ifcClassToItemTypesMap.set(ifcClassName.toLocaleLowerCase(), [itemType]);
      }
    }
  }

  return ifcClassToItemTypesMap;
};

/**
 * IFC classes representing non-geometric elements that should be excluded from 3D takeoff.
 * These elements lack physical dimensions (Length, Area, Volume) and are not quantifiable
 * (e.g. grids/grid axes and 0D/1D/2D annotations).
 * Stored in lowercase for case-insensitive comparison.
 */
export const EXCLUDED_NON_GEOMETRIC_IFC_CLASSES: ReadonlySet<string> = new Set(['ifcgrid', 'ifcannotation']);
