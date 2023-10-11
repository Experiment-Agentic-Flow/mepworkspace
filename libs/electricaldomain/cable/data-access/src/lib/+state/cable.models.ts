/**
 * Interface for the 'Cable' data
 */

import { BooleanOptions, NumberOptions, SelectionOptions, Phase, RegulatoryAuthority } from "../../../../../common/data-access/src/lib/common.models";

export interface CableEntity {
  currentState?: ViewCable | null;
  options?: CableOptions | null;
}

export interface ViewCable {
  id?: string;
  name?: string;
  discriminator?: string;
  description?: string;
  phase?: Phase;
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
  groupedCablesSettings? : GroupedCablesSettings;
}

export interface CableOptions {
  cableType?: CableTypeOptions;
  cableLength?: CableLengthOptions;
  euroClassification?: CableEuroClassificationOptions;
  complianceRules?: ComplianceRuleOptions;
  installationMethod?: InstallationMethodOptions;
  inGroundProperties?: InGroundPropertiesOptions;
  configuration?: SelectionOptions<CableConfig>;
  thermalInsulation?: CableThermalInsulationOptions;
  cableThermalSettings?: CableThermalPropertiesOptions;
  size?: CableSizeOptions;
  phase?: SelectionOptions<Phase>;
  cableNeutralSetting?: NeutralSizeConductorOptions;
  earthFaultDisconnectionTime?: EarthFaultDisconnectionTimeOptions;
  parallelCablesSettings?: ParallelCablesSettingsOptions;
  groupedCableSettings?: GroupedCablesSettingsOptions;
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
  noInParallel: number;
  isSpacedMoreThanTwo: boolean;
  noInGroup: number;
  isSimulatedOverload: boolean;
  deratingForXCables: number;
  spacing: number;
  noOfTrays: number;
  noOfCablesPerTray: number;
  inGroudDuctConfig: InGroudDuctConfig;
  groupingArrangement: GroupingArrangement;
}

export interface InGroudDuctConfig {
  noOfDucts: number;
  noOfCircuitsPerDuct: number;
  depthOfLay: number;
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

export interface EarthFaultDisconnectionTime {
  maxDisconnectionTimeMode: MaxDisconnectionTimeMode;
  disconnectionTime: number;
}

export enum MaxDisconnectionTimeMode {
  Auto = 1,
  Fixed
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
  shouldShowDropDown: boolean;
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

export interface CableThermalPropertiesOptions{
  temperature?: NumberOptions;
  shouldOverrideCa?: BooleanOptions;
  overrideCa?: NumberOptions;
  isInGround: boolean;
  calculatedCa?: number;
}

export interface NeutralSizeConductorOptions {
  reducedNeutral: SelectionOptions<ReducedNeutral>;
  reducedNeutralSizeId: SelectionOptions<number>;
  showReducedNeutralSizeSettings: boolean;
}

export interface EarthFaultDisconnectionTimeOptions {
  maxDisconnectionTimeMode: SelectionOptions<MaxDisconnectionTimeMode>;
  disconnectionTime: SelectionOptions<number>;
  autoDisconnectionTime: number;
  autoDisconnectionTimeString: string;
  earthFaultDisconnectionLimitInfo: string;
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
  // The phase of the cable.
  cablePhase: Phase;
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
  // The phase of the cable.
  cablePhase: Phase;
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