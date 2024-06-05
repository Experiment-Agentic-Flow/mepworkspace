import { Ocpd, Regulation } from "libs/electricaldomain/common/data-access/src/lib/common.models";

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

// The options based on the filtered devices.
export interface GetFilteredResponseOptions {
  // The categories options. 
  categories: Array<string>;

  // The manufacturers options. 
  manufacturers: Array<string>;

  // The family options.
  families: Array<string>;

  // The type options.
  types: Array<string>;

  // The protection options.
  protections: Array<string>;

  // The families by manufacturer dictionary.
  familiesByManufacturer: FilterDictionary | undefined;

  // The types by family dictionary.
  typesByFamily: FilterDictionary | undefined;

  // The protections by type dictionary.
  protectionsByType: FilterDictionary | undefined;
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