import { DeviceDataId, DeviceUseCase, ProtectiveDevice, Regulation } from "libs/electricaldomain/common/data-access/src/lib/common.models";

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

export interface FilterResponseOption<T> {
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

  // Specifies whether the device has RCD.
  hasRcd: boolean | null;

  // Specifies whether the device has AFDD.
  hasAfdd: boolean | null;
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
  ModifyCategoryFilter,
  ClearFilters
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
  // The OCPD options.
  ocpd?: OcpdOptions | null;
}

// The OCPD options.
export interface OcpdOptions {
  // Specifies whether the OCPD is mandatory.
  isMandatory?: boolean;

  // Specifies whether the OCPD has RCD.
  hasRcd?: boolean;

  // Specifies whether the OCPD has AFDD.
  hasAfdd?: boolean;
}

// Request body that contains the information used for getting the device data.
export interface GetDeviceRequest {
  // The regulation.
  regulation: Regulation;

  // Id.
  id: DeviceDataId;
}