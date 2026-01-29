export enum SystemEarthing {
    Unspecified,
    Tn,
    Tt,
}

export enum SpacingOptionsMode {
    /// <summary>
    /// Spacing is specified by selecting from a list of discreet values.
    /// </summary>
    Selection,

    /// <summary>
    /// Spacing is specified by entering a value within a range.
    /// </summary>
    Range
}

export interface BooleanOptions {
    available: boolean;
    notAvailableReason: string;
}

export interface NumberOptions {
    minValue: number;
    minValueInclusive: boolean;
    maxValue: number;
    maxValueInclusive: boolean;
    available: boolean;
    notAvailableReason: string;
    decimalPlaces?: number;
    selectAlternativeStep: number;
    preferredAlternativeValue: number;
    additionalInfo: string;
}

export const MAX_DECIMAL_PLACES_FOR_DISPLAY: number = 8;

export interface SpacingOptions {
    available: boolean;
    notAvailableReason: string;
    mode: SpacingOptionsMode;
    selectionOptions: SelectionOptions<number>;
    rangeOptions: NumberOptions;
}

/**
 * @deprecated Phase has been deprecated. Use ElectricalConnectionType and/or SpecificPhase.
**/
export enum Phase {
    SingleA = 1,
    SingleB = 2,
    SingleC = 3,
    Three = 4,
}

/**
 * @deprecated CorePhase has been deprecated. Use ConnectionType and/or SpecificPhase.
**/
export enum CorePhase {
    L1 = 0,
    L2 = 1,
    L3 = 2,
    L123 = 3,
}

export enum SpecificPhase {
    SingleA = 1,
    SingleB = 2,
    SingleC = 3,
}

export enum ElectricalConnectionType {
    AcThreePhase,
    AcThreePhaseNeutral,
    AcSinglePhaseNeutral,
}

import { GainsightUser } from '../../../../../shared/platform/gainsight/model/src/lib/models/gainsight-user';
import { languageEnglish, languageDutch, languageGerman } from './common.constants';

export const availableLanguages = [languageEnglish, languageDutch, languageGerman];

export interface SelectionOptions<T> {
    availableOptions: Array<SelectionOption<T>>;
    available: boolean;
    notAvailableReason: string;
}

export interface SelectionOption<T> {
    value: T | null;
    displayValue: string | null;
    available: boolean;
    notAvailableReason: string;
}

export interface IBondingConductorSettingsOptions {
    cableLength: NumberOptions;
    cableSize: NumberOptions;
    cableTypeId: SelectionOptions<string>;
    nonEditableProperties: Array<string>;
}

export class BondingConductorSettingsOptions implements IBondingConductorSettingsOptions {
    private _cableLength!: NumberOptions;
    public get cableLength(): NumberOptions {
        return this._cableLength;
    }
    public set cableLength(value: NumberOptions) {
        this._cableLength = value;
    }
    private _cableSize!: NumberOptions;
    public get cableSize(): NumberOptions {
        return this._cableSize;
    }
    public set cableSize(value: NumberOptions) {
        this._cableSize = value;
    }
    cableTypeId!: SelectionOptions<string>;
    nonEditableProperties: string[] = ['resistance', 'reactance'];

    constructor(cblLen: NumberOptions, cblSize: NumberOptions, cblTypeId: SelectionOptions<string>) {
        this.cableLength = cblLen;
        this.cableSize = cblSize;
        this.cableTypeId = cblTypeId;
    }
}

export enum ElectrodeType {
    Plate,
    Rod
}

export enum RodLayout {
    Inline,
    HollowSquare,
}

export enum TnEarthingSupply {
    ThreePhaseLowVoltageDistributionMain,
    ThreePhaseLowVoltageSubStation,
    SinglePhaseCopperCable,
    SinglePhaseAluminiumCable,
}

export interface BondingConductorSettings {
    resistance: number;
    reactance: number;
    cableLength: number;
    cableSize: number;
    cableTypeId: string;
}

export class ElectrodeSettingsOptions {
    electrodeType: SelectionOptions<ElectrodeType>;
    rodLayout: SelectionOptions<RodLayout>;
    soilResitivity: NumberOptions;
    plateHeight: NumberOptions;
    plateWidth: NumberOptions;
    plateArea: NumberOptions;
    plateSpacing: SelectionOptions<number>;
    rodLength: NumberOptions;
    rodDiameter: NumberOptions;
    rodSpacing: NumberOptions;
    numberOfElectrodes: NumberOptions;
    nonEditableProperties: string[] = ['resistance'];
    constructor(elType: SelectionOptions<ElectrodeType>,
        rodLayout: SelectionOptions<RodLayout>,
        soilResistivity: NumberOptions,
        plateHeight: NumberOptions,
        plateWidth: NumberOptions,
        plateArea: NumberOptions,
        plateSpacing: SelectionOptions<number>,
        rodLength: NumberOptions,
        rodDiameter: NumberOptions,
        rodSpacing: NumberOptions,
        numberOfElectrodes: NumberOptions) {
        this.electrodeType = elType;
        this.rodLayout = rodLayout;
        this.rodDiameter = rodDiameter;
        this.rodLength = rodLength;
        this.rodSpacing = rodSpacing;
        this.soilResitivity = soilResistivity;
        this.plateArea = plateArea;
        this.plateHeight = plateHeight;
        this.plateWidth = plateWidth;
        this.plateSpacing = plateSpacing;
        this.numberOfElectrodes = numberOfElectrodes;
    }
}

export interface TnEarthingSettings {
    earthingSupply: TnEarthingSupply
    cableLength: number
    cableSize: number;
}

export interface TnEarthingSettingsOptions {
    earthingSupply: SelectionOptions<TnEarthingSupply>;
    cableLength: SelectionOptions<number>;
    cableSize: SelectionOptions<number>;
}

export interface TtEarthingSettingsOptions {
    protectiveEquipotentialBonding: BooleanOptions;
    bondingConductor: BondingConductorSettingsOptions;
    electrode: ElectrodeSettingsOptions;
    bondingConductorResistance: NumberOptions;
    bondingConductorReactance: NumberOptions;
    electrodeResistance: NumberOptions;
    electrodeReactance: NumberOptions;
}

export interface TtEarthingSettings {
    protectiveEquipotentialBonding: boolean;
    bondingConductor: BondingConductorSettings;
    electrode: ElectrodeSettings;
    bondingConductorResistance: number;
    bondingConductorReactance: number;
    electrodeResistance: number;
    electrodeReactance: number;
}


export interface ElectrodeSettings {
    resistance: number
    electrodeType: ElectrodeType
    soilResitivity: number;
    plateHeight: number;
    plateWidth: number;
    plateArea: number;
    plateSpacing: number;
    rodLength: number;
    rodDiameter: number;
    rodSpacing: number;
    rodLayout: RodLayout;
    numberOfElectrodes: number;
}

export interface FaultLevelOptions {
    faultCurrent: NumberOptions;
    powerFactor: NumberOptions;
    ze: NumberOptions;
    re: NumberOptions;
    xe: NumberOptions;
}

export interface FaultLevels {
    faultCurrent: number;
    powerFactor: number;
    ze: number;
    re: number;
    xe: number;
}

export interface VoltageDropSettingsOptions {
    supplyType: VoltageDropLimits;
    addAdditionalDropAllowance: BooleanOptions;
    voltageDropMode: SelectionOptions<VoltageDropMode>;
    limitsPercent: NumberOptions;
    voltageDropLimits: NumberOptions;
    minVoltageDropLimits: NumberOptions;
}

export interface VoltageDropLimits {
    availableOptions: Array<VoltageDropLimit>;
    available: boolean;
    notAvailableReason: string | null;
}

export interface VoltageDropLimit extends SelectionOption<VoltageDropSupplyType> {
    lightingLimitPercent: number;
    othersLimitPercent: number;
}

export interface VoltageDropSettings {
    supplyType: VoltageDropSupplyType;
    addAdditionalDropAllowance: boolean;
    voltageDropMode: VoltageDropMode;
    limitsPercent: number;
}

export enum VoltageDropSupplyType {
    Private,
    Public
}

export enum VoltageDropMode {
    Standard,
    UserDefined
}

export interface OptionsWrapper<TModel, TOptions> {
    currentState: TModel | null;
    options: TOptions | null;
}

export interface TnFaultLevelRequest {
    tnEarthingSettings: TnEarthingSettings | null;
    phase: number;
    phaseNominalVoltage: number;
}

export interface FaultLevelsResponse {
    phaseFaultLevels: FaultLevels | null;
    earthFaultLevels: FaultLevels | null;
}

export interface ApplyResponse {
    success: boolean
    errors: Array<string>
    eventIds: Array<string>
}

export enum RegulatoryAuthority {
    UK,
    ADDC,
    DEWA,
    NEN,
    NEN2020,
    IEC,
    VDE,
    UKAMD2,
    UKAMD3,
    VDE2023
}
export const ProjectSettingsRegulatoryAuthority = RegulatoryAuthority.UKAMD2;

export enum Regulation {
    Uk,
    UkAmendment2,
    Dewa,
    Addc,
    Nen,
    Nen2020,
    Iec,
    Vde,
    UkAmendment3,
    Vde2023
}
export const DefaultRegulation = Regulation.UkAmendment2;

export interface ButtonStatus {
    isApplyEnabled: boolean;
    isApplying: boolean;
}

export enum MaxDisconnectionTimeMode {
    Auto = 1,
    Fixed
}

export interface EarthFaultDisconnectionTime {
    maxDisconnectionTimeMode: MaxDisconnectionTimeMode;
    disconnectionTime: number;
}

export interface EarthFaultDisconnectionTimeOptions {
    maxDisconnectionTimeMode: SelectionOptions<MaxDisconnectionTimeMode>;
    disconnectionTime: SelectionOptions<number>;
    autoDisconnectionTime: number | null;
    autoDisconnectionTimeString: string;
    earthFaultDisconnectionLimitInfo: string | null;
}

export interface FilterOption<T> {
    isSelected: boolean,
    value: T,
    displayValue: string,
    count: number
}

export interface FilterOptions<T> {
    options: Array<FilterOption<T>>;
}

export const accessTokenConstant = 'accessToken';

// Data about a device.
export interface ProtectiveDevice {
    // Primary key for storing the model information, this key is used to distinguish the protective device in the project.
    id: string;

    // The type of the protective device.
    protectiveDeviceType: ProtectiveDeviceType | null;

    // Specifies if the protective device has auto rating or not.
    isAutoRating: boolean;

    // The rating of the protective device.
    rating: number;

    // Manufacturer.
    manufacturer: string | null;

    // Family.
    family: string | null;

    // Type.
    type: string | null;

    // Protection.
    protection: string | null;

    // Gets or sets a value indicating whether it is exempt from earth fault selectivity checks.
    isExemptFromEarthFaultSelectivityChecks: boolean;
}

// The type of protective device.
export interface ProtectiveDeviceType {
    // The protective device key.
    pdKey: PDKey | null;

    // The circuit protection device type.
    circuitProtectionDeviceType: CircuitProtectionDeviceType | null;
}

// The protective device key.
export interface PDKey {
    // The manufacturer of the protective device.
    manufacturer: string;

    // The family of the protective device.
    family: string;

    // The type of the protective device.
    type: string;

    // The protection of the protective device.
    protection: string;
}

// The circuit protection device type.
export enum CircuitProtectionDeviceType {
    // The overcurrent circuit protection device.
    Ocpd,

    // The add-on RCD protective device.
    AddOnRcd,

    // The add-on AFDD protective device.
    AddOnAfdd,
}
export const externalAuthenticationConstant = 'externalAuthentication';

// Id for the device data.
export interface DeviceDataId {
    // Manufacturer.
    manufacturer: string | null;

    // Family.
    family: string | null;

    // Type.
    type: string | null;

    // Protection.
    protection: string | null;
}

// Navigation service actions.
export enum NavigationServiceAction {
    // No action.
    NoAction,

    // The cancel action.
    Cancel,

    // The select action.
    Select,

    // The add action.
    Add,

    // The remove action.
    Remove,

    // The reload action.
    Reload
}

// A use case for the device being selected, this is used to pre-restrict the devices.
export interface DeviceUseCase {
    // The voltage level.
    voltageLevel: VoltageLevel | null;

    // The type of device.
    deviceType: DeviceType | null;
}

// The type of device
export enum DeviceType {
    // An overcurrent protective device.
    Ocpd,

    // A residual current device.
    Rcd,

    // An arc fault detection device.
    Afdd
}

// The voltage level.
export enum VoltageLevel {
    // The device is for low voltage
    LowVoltage,

    // The device is for high voltage
    HighVoltage
}

// The device combination entity.
export interface DeviceCombinationEntity {
    currentState?: DeviceCombination;
    options?: DeviceCombinationOptions;
}

// The device combination data.
export interface DeviceCombination {
    // The OCPD data.
    ocpd?: ProtectiveDevice | null;

    // The RCD data.
    rcd?: ProtectiveDevice | null;

    // The AFDD data.
    afdd?: ProtectiveDevice | null;
}

// The device combination options.
export interface DeviceCombinationOptions {
    // Regulation
    regulation?: Regulation | null;

    // The OCPD options.
    ocpd?: OcpdOptions | null;

    // The AFDD options.
    afddOptions?: DeviceOptions | null;

    // The RCD options.
    rcdOptions?: DeviceOptions | null;

    // The OCPD conductor options.
    conductor?: DeviceCombinationConductorOptions | null;
}

// The OCPD options.
export interface OcpdOptions extends DeviceOptions{
    // Specifies whether the OCPD is mandatory.
    isMandatory?: boolean;

    // Specifies whether the OCPD has RCD.
    hasRcd?: boolean;

    // Specifies whether the OCPD has AFDD.
    hasAfdd?: boolean;
}

// Device options for protective devices.
export interface DeviceOptions {
    // The calculated nominal rating for the device (if available)
    calculatedNominalRating?: number | null;

    // The options to specify whether it is exempt from earth fault selectivity checks.
    isExemptFromEarthFaultSelectivityChecks?: BooleanOptions | null;
}

// The OCPD options.
export interface DeviceCombinationConductorOptions {
    // The id of the owner of the device combination.
    // This owner is the component that is upstream to the conductor.
    ownerId?: string | null;

    // The id of the location where the device combination is used.
    // This location is inside the component that is upstream to the conductor.
    locationId?: string | null;

    // Specifies if the conductor is connected upstream.
    isConnectedUpstream?: boolean;
}

// A dictionary where the key is a location id and the value is the options for a device combination.
export interface DeviceCombinationEntityByLocationId {
    [index: string]: DeviceCombinationEntity;
}

export const qpRegulation = 'reg';

// Defines a generic dictionary type with keys of type Key and values of type Value.
// Utilizes mapped types syntax to map each key to its corresponding value.
export type Dictionary<Key extends keyof any, Value> = {
    [key in Key]: Value;
};

// Represents a structure that holds a value and its associated options.
// Both the value and options can be null.
export type ValueWithOptions<Value, Options> = {
    value: Value | null; // The main value, can be of any type specified by Value.
    options: Options | null; // A set of valid values. The main value, above, should occur within this set.
}

// A specialized version of ValueWithOptions specifically for numeric values.
export type NumberWithOptions = ValueWithOptions<number, NumberOptions>;

// Extends ValueWithOptions by adding an 'elected' field.
// This type is useful for cases where a value can be 'in use'/'not in use', 'elected'/'not elected', 'chosen'/'not chosen'.
export type ElectableValueWithOptions<Value, Options> = {
    value: Value | null; // The main value, can be of any type specified by Value.
    options: Options | null; // A set of valid values. The main value, above, should occur within this set.
    elected: boolean | null; // Indicates whether the value is 'in use'/elected/chosen.
}

// A specialized version of ElectableValueWithOptions for numeric values.
export type ElectableNumberWithOptions = ElectableValueWithOptions<number, NumberOptions>;

// Interface for the UI Configuration
export interface IUiConfig {
    visible?: boolean;
    enabled?: boolean;
}

// Type to hold the UI Configuration
export type UiConfig = IUiConfig;

// Type for the Loaded UI Configuration
export type LoadedUiConfig<T = any> = Record<string, T>;

// Interface for Providing the Injected Configuration required for the directive.
export interface ProviderUiConfig {
    client: string;
    loader: UiLoader;
    alias?: string;
}

//Map type for storing a Generic Record.
export type HashMap<T = any> = Record<string, T>;

//Type for supplying the loader for the client.
export type UiLoader = Promise<LoadedUiConfig>;

export class ElectricalDomainGainSightUser extends GainsightUser {
  clientAppName: string | undefined;
  clientAppVersion: string | undefined;
}
