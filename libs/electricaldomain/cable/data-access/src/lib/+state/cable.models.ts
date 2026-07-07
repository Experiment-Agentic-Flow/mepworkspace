/**
 * Interface for the 'Cable' data
 */

import {
  BooleanOptions, EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions, ElectricalConnectionType, NumberOptions, Regulation, RegulatoryAuthority,
  SelectionOption,
  SelectionOptions,
  SpacingOptions
} from "../../../../../common/data-access/src/lib/common.models";

export interface CableEntity {
  currentState?: ViewCable | null;
  options?: CableOptions | null;
}

export interface ViewCable {
  id?: string;
  name?: string;
  discriminator?: string;
  description?: string;
  connectionType? : ElectricalConnectionType;
  cableType?: CableType;
  installationMethod?: InstallationMethod;
  configuration?: CableConfig;
  cableMaterial?: CableMaterial;
  conduitTrunkingMaterial?: ConduitTrunkingMaterial;
  grouping?: CableGrouping;
  cableLength?: CableLength;
  euroClassification?: CableEuroClassification;
  complianceRules?: ComplianceRule;
  deratingOverrides?: DeratingOverrides;
  cableThermalSettings?: CableThermalProperties;
  inGroundProperties?: InGroundProperties;
  thermalInsulation?: CableThermalInsulation;
  size?: CableSize;
  cableNeutralSetting?: CableNeutral;
  earthFaultDisconnectionTime?: EarthFaultDisconnectionTime;
  parallelCablesSettings?: ParallelCablesSettings;
  groupedCablesSettings?: GroupedCablesSettings;
  cpc?: Cpc;
}

export interface CableOptions {
  cableType?: CableTypeOptions;
  cableLength?: CableLengthOptions;
  euroClassification?: CableEuroClassificationOptions;
  complianceRules?: ComplianceRuleOptions;
  installationMethod?: InstallationMethodOptions;
  conduitTrunkingMaterial? : ConduitTrunkingMaterialOptions;
  inGroundProperties?: InGroundPropertiesOptions;
  configuration?: SelectionOptions<CableConfig>;
  thermalInsulation?: CableThermalInsulationOptions;
  cableThermalSettings?: CableThermalPropertiesOptions;
  size?: CableSizeOptions;
  connectionType?: SelectionOptions<ElectricalConnectionType>;
  cableNeutralSetting?: NeutralSizeConductorOptions;
  earthFaultDisconnectionTime?: EarthFaultDisconnectionTimeOptions;
  parallelCablesSettings?: ParallelCablesSettingsOptions;
  groupedCablesSettings?: GroupedCablesSettingsOptions;
  cpc?: CpcOptions;
  regulation?: Regulation; //TODO: Remove if Project component is created; in which this will be read from the Project state.
}

export interface CableType {
  id: number;
}

export interface InstallationMethod {
  id: number;
}

export enum CableConfig {
  FlatTouching,
  HorizontalFlatSpaced,
  VerticalFlatSpaced,
  Trefoil
}

export enum CableMaterial {
  Copper,
  Aluminium,
  Steel
}

export enum ConduitTrunkingMaterial {
  Plastic,
  Metal
}

export interface CableGrouping {
  deratingForXCables: number;
  spacing: number;
  noOfCablesPerTray: number;
  inGroudDuctConfig: InGroudDuctConfig;
}

export interface InGroudDuctConfig {
  noOfDucts: number;
  noOfCircuitsPerDuct: number;
  depthOfLay: number;
}

export interface CableLength {
  length: number;
  distance: number;
  overrideDesignAllowance: number;
  overrideDesignAllowanceType: AllowanceType;
  shouldOverrideDesignAllowance: boolean;
}

export enum AllowanceType {
  Meters,
  Percentage
}

export interface CableEuroClassification {
  euroClass: EuroClass;
  smokeProduction: SmokeProduction;
  acidity: Acidity;
  flamingDroplets: FlamingDroplets;
}

export enum EuroClass {
  Undefined,
  ClassAca,
  ClassB1ca,
  ClassB2ca,
  ClassCca,
  ClassDca,
  ClassEca
}

export enum SmokeProduction {
  Undefined,
  S1,
  S1a,
  S1b,
  S2,
  S3
}

export enum Acidity {
  Undefined,
  A1,
  A2,
  A3
}

export enum FlamingDroplets {
  Undefined,
  D0,
  D1,
  D2
}

export interface ComplianceRule {
  concealedInCeilingsOrFloorsComplianceRule: ConcealedInCeilingsOrFloorsComplianceRule;
  concealedInWallsOrPartitionsComplianceRule: ConcealedInWallsOrPartitionsComplianceRule;
}

export interface ConcealedInCeilingsOrFloorsComplianceRule {
  compliesTo5226201Or5226204: boolean;
}

export interface ConcealedInWallsOrPartitionsComplianceRule {
  compliesTo5226202Or5226203: boolean;
  compliesTo5226204: boolean;
}

export interface DeratingOverrides {
  shouldOverrideCa: boolean;
  overrideCa: number;
  shouldOverrideCd: boolean;
  overrideCd: number;
  shouldOverrideCg: boolean;
  overrideCg: number;
  shouldOverrideCi: boolean;
  overrideCi: number;
  shouldOverrideCs: boolean;
  overrideCs: number;
}

export interface CableThermalProperties {
  temperature: number;
  overrideCa: number;
  shouldOverrideCa: boolean;
}

export interface InGroundProperties {
  depthOfLay: number;
  shouldOverrideCd: boolean;
  overrideCd: number;

  soilThermalResistivity: number;
  shouldOverrideCs: boolean;
  overrideCs: number;
}

export interface CalculatedValues {
  calculatedCd?: number | undefined;
  calculatedCs?: number | undefined;
  calculatedCi?: number | undefined;
  calculatedCa?: number | undefined;
}

export interface CableSize {
  id: number;
  isAuto: boolean;
}

export interface CableThermalInsulation {
  distance: number;
  shouldOverrideCi: boolean;
  overrideCi: number;
}

export interface CableNeutral {
  reducedNeutral: ReducedNeutral;
  reducedNeutralSizeId: number;
}

export enum ReducedNeutral {
  Auto,
  Double,
  Manual
}

export interface ParallelCablesSettings {
  noInParallel: number;
  isSpacedMoreThanTwo: boolean;
}

export interface GroupedCablesSettings {
  noInGroup: number;
  isSimultaneousOverload: boolean;
  groupingArrangement?: GroupingArrangement;
  noOfSupports: number;
  shouldOverrideCg: boolean;
  overrideCg: number;
  spacing: number;
}

export enum GroupingArrangement {
  HorizontalSpaced,
  HorizontalTouching,
  VerticalSpaced,
  VerticalTouching,
  HorizontalTrefoilSpaced,
  VerticalTrefoilSpaced,
  SingleLayer
}

export interface CableTypeOptions {
  id: CableTypeSelectionOptions;
}

export interface CableTypeSelectionOptions {
  availableOptions: Array<CableTypeSelectionOption>;
}

export interface CableTypeSelectionOption {
  value: number;
  description: string;
  material: string;
  codes: Array<string>;
  available: boolean;
}

export interface CableEuroClassificationOptions {
  euroClass: SelectionOptions<EuroClass>;
  smokeProduction: SelectionOptions<SmokeProduction>;
  acidity: SelectionOptions<Acidity>;
  flamingDroplets: SelectionOptions<FlamingDroplets>;
}

export interface ComplianceRuleOptions {
  concealedInCeilingsOrFloorsComplianceRule: ConcealedInCeilingsOrFloorsComplianceRuleOptions;
  concealedInWallsOrPartitionsComplianceRule: ConcealedInWallsOrPartitionsComplianceRuleOptions;
}

export interface ConcealedInCeilingsOrFloorsComplianceRuleOptions {
  compliesTo5226201Or5226204: BooleanOptions;
}

export interface ConcealedInWallsOrPartitionsComplianceRuleOptions {
  compliesTo5226202Or5226203: BooleanOptions;
  compliesTo5226204: BooleanOptions;
}

export interface InstallationMethodOptions {
  id: InstallationMethodSelectionOptions;
}

export interface InstallationMethodSelectionOptions {
  availableOptions: Array<InstallationMethodSelectionOption>;
}

export interface InstallationMethodSelectionOption {
  value: number;
  description: string;
  isBicc?: boolean;
  isInGround?: boolean;
}

export interface CableLengthOptions {
  length: NumberOptions;
  // distance: number;
  overrideDesignAllowance: NumberOptions;
  overrideDesignAllowanceType: SelectionOptions<AllowanceType>;
  shouldOverrideDesignAllowance: BooleanOptions;
}

export interface InGroundPropertiesOptions {
  depthOfLay: NumberOptions;
  shouldOverrideCd: BooleanOptions;
  overrideCd: NumberOptions;
  calculatedCd: number;

  soilThermalResistivity: NumberOptions;
  shouldOverrideCs: BooleanOptions;
  overrideCs: NumberOptions;
  soilThermalResistivitySelOptions: SelectionOptions<number>;
  calculatedCs: number;
  showSoilResistivityDropDown: boolean;
}

export interface CableThermalInsulationOptions {
  distance: NumberOptions;
  shouldOverrideCi: BooleanOptions;
  overrideCi: NumberOptions;
  calculatedCi: number;
}

export interface CableSizeOptions {
  id: CableSizeSelectionOptions;
  isAuto: BooleanOptions;
  calculatedPhaseSize?: number | null;
}

export interface CableSizeSelectionOptions {
  availableOptions: Array<CableSizeSelectionOption>;
}

export interface CableSizeSelectionOption {
  value: number;
  size: number;
  rating: number;
  available: boolean;
}

export interface CableThermalPropertiesOptions {
  temperature?: NumberOptions;
  shouldOverrideCa?: BooleanOptions;
  overrideCa?: NumberOptions;
  isInGround: boolean;
  calculatedCa?: number;
  defaultTemperature?: number;
}

export interface NeutralSizeConductorOptions {
  reducedNeutral: SelectionOptions<ReducedNeutral>;
  reducedNeutralSizeId: SizeSelectionOptions;
  showReducedNeutralSizeSettings: boolean;
  calculatedNeutralSize?: number | null;
}

export interface ParallelCablesSettingsOptions {
  noInParallel: NumberOptions;
  isSpacedMoreThanTwo: BooleanOptions;
}

export interface GroupedCablesSettingsOptions {
  noInGroup: NumberOptions;
  isSimultaneousOverload: BooleanOptions;
  showThermoSettingCableWarning: boolean;
  thermoSettingCableWarningToolTip: string;
  groupingArrangement: SelectionOptions<GroupingArrangement>;
  noOfSupports: SelectionOptions<number>;
  shouldOverrideCg: BooleanOptions;
  overrideCg: NumberOptions;
  calculatedCg: number | null;
  spacing: SpacingOptions;
}

// Class used for the [FromBody] request of the GetCalculatedCd service.
export interface CdCalculationRequest extends DeratingFactorsCalcRequest {
  // The depth of lay.
  depthOfLay: number;
}

// Class used for the [FromBody] request of the GetCalculatedCs service.
export interface CsCalculationRequest extends DeratingFactorsCalcRequest {
  // Thermal resistivity.
  thermalResistivity: number;
}

export interface DeratingFactorsCalcRequest extends CableTypeBaseRequest {
  // The installation method id.
  installationMethodId: number;
  // The connection type of the cable.
  connectionType: ElectricalConnectionType;
  // The cable size id.
  cableSizeId: number;
  // True if the cable size is automatic.
  isCableSizeAuto: boolean;
}

interface CableTypeBaseRequest {
  // The regulatory authority.
  regulatoryAuthority: RegulatoryAuthority;
  // The cable type id.
  cableTypeId: number;
}

export interface CaCalculationRequest extends CableTypeBaseRequest {
  // The connection type of the cable.
  connectionType: ElectricalConnectionType;
  // The installation method id.
  installationMethodId: number;
  // The temperature
  temperature: number;
}

// Class used for the [FromBody] request of the GetCalculatedCi service.
export interface CiCalculationRequest {
  // The distance of the cable run.
  distance: number;
}

export interface GenericCpcConductor {
  isUsed: boolean;
}

export interface GenericCpcConductorOptions {
  isUsed: BooleanOptions;
}

export interface IntegralCpcConductorOptions extends GenericCpcConductorOptions {
  isInteractable: boolean;
  unInteractableReason: string;
}

export interface SeparateCpcConductorOptions extends GenericCpcConductorOptions {
  isInteractable: boolean;
  unInteractableReason: string;
  isAuto: BooleanOptions;
  sizeId: SizeSelectionOptions;
  cpcSizeCalculationResults?: CpcSizeCalculationResults;
}

export interface SizeSelectionOptions {
  availableOptions: Array<SizeSelectionOption>;
  available: boolean;
  notAvailableReason: string;
}

export interface SizeSelectionOption extends SelectionOption<number> {
  size: number;
}

export interface SeparateCpcConductor extends GenericCpcConductor {
  isAuto: boolean;
  sizeId: number;
}

export interface CpcSizeCalculationResults {
  actualSize: number;
}

export interface Cpc {
  integralConductor?: GenericCpcConductor;
  separateConductor?: SeparateCpcConductor;
  armouredConductor?: GenericCpcConductor;
  earthConductor?: GenericCpcConductor;
  sheathedConductor?: GenericCpcConductor;
  metallicTrunking?: GenericCpcConductor;
  metallicConduit?: GenericCpcConductor;
}

export interface CpcOptions {
  integralConductor?: IntegralCpcConductorOptions;
  separateConductor?: SeparateCpcConductorOptions;
  armouredConductor?: GenericCpcConductorOptions;
  earthConductor?: GenericCpcConductorOptions;
  sheathedConductor?: GenericCpcConductorOptions;
  metallicTrunking?: GenericCpcConductorOptions;
  metallicConduit?: GenericCpcConductorOptions;
}

export interface ConduitTrunkingMaterialOptions {
  conduitTrunkingMaterial? : SelectionOptions<ConduitTrunkingMaterial>;
  isConduitInstMethod?: boolean;
  available?: boolean;
  notAvailableReason?: string;
}