import { DeviceDataId, Ocpd, Regulation } from "libs/electricaldomain/common/data-access/src/lib/common.models";

/**
 * Interface for the 'Protectivedevice' data
 */
export interface ProtectivedeviceEntity {
  id: string | number; // Primary ID
  name: string;
}

// Request body that contains the information used for getting the filtered devices.
export interface GetFilteredRequest {
  // The regulation.
  regulation: Regulation;

  // The page index (numbering starts at 0).
  pageIndex: number;

  // The amount of devices that are displayed on one page.
  pageSize: number;

  // The categories that are included for the filtering process.
  categories: Array<string> | null | undefined;

  // The manufacturers that are included for the filtering process.
  manufacturers: Array<string> | null | undefined;

  // The families that are included for the filtering process.
  families: Array<string> | null | undefined;

  // The types that are included for the filtering process.
  types: Array<string> | null | undefined;

  // The protections that are included for the filtering process.
  protections: Array<string> | null | undefined;

  // The use case for the device to pre-restrict the devices.
  useCase: DeviceUseCase | null;
}

export interface FilterResponseOption<T>{
  value: T;
  count: number;
}

// Response body from the service call used for getting the filtered devices.
export interface GetFilteredResponse {
  // Index of the returned page.
  pageIndex: number;

  // Total number of devices, across all pages.
  totalItems: number;

  // The filtered devices.
  items: Array<DeviceData>;

  // The options based on the filtered devices.
  options: GetFilteredResponseOptions;
}

// Device data used in the selection of the devices.
export interface SelectionDevice {
  // Data about a device.
  deviceData: DeviceData;

  // Specifies if the device has auto rating or not.
  isAutoRating: boolean;

  // The rating.  
  rating: number;

  // The ratings that are available for this device.  
  ratings: Array<number>;
}

// Data about a device.
export interface DeviceData {
  // Id.
  id: DeviceDataId | null;

  // Category.
  category: string | null;

  // Manufacturer.
  manufacturer: string | null;

  // Family.
  family: string | null;

  // Type.
  type: string | null;

  // Protection.
  protection: string | null;

  // The ratings that are available for this protective device.  
  ratings: Array<number> | null;
}

// The options based on the filtered devices.
export interface GetFilteredResponseOptions {
  // The categories options. 
  categories: Array<FilterResponseOption<string>>;

  // The manufacturers options. 
  manufacturers: Array<FilterResponseOption<string>>;

  // The family options.
  families: Array<FilterResponseOption<string>>;

  // The type options.
  types: Array<FilterResponseOption<string>>;

  // The protection options.
  protections: Array<FilterResponseOption<string>>;
}

export interface FilterDictionary {
  [index: string]: Array<string>;
}

// Actions that are used in the Protective Device Selector UI.
export enum PdSelectorAction {
  NoAction,
  Initialization,
  ShowMore,
  ModifyManufacturerFilter,
  ModifyFamilyFilter,
  ModifyTypeFilter,
  ModifyProtectionFilter,
  ModifyCategoryFilter
}

// Request body that contains the information used for getting the device combination data.
export interface GetCombinationRequest {
  // The regulation.
  regulation: Regulation;

  // The id of the project where the device is present.
  projectId: string;

  // The id of the owner of the device.
  ownerId: string;

  // The id of the location where the device is used.
  locationId: string;
}

// Response body from the service call used for getting the device combination data.
export interface GetCombinationResponse {
  // The OCPD data.
  ocpd: Ocpd | null;
}

// Request body that contains the information used for getting the device data.
export interface GetDeviceRequest {
  // The regulation.
  regulation: Regulation;

  // Id.
  id: DeviceDataId;
}

// A use case for the device being selected, this is used to pre-restrict the devices.
export interface DeviceUseCase{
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
export enum VoltageLevel{
  // The device is for low voltage
  LowVoltage,

  // The device is for high voltage
  HighVoltage
}