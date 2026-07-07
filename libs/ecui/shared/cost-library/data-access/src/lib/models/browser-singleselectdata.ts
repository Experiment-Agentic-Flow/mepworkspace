
export class BrowserSingleSelectData {  
  showBackButton = false;
  showCancelButton = true;  
  showCloseButton = false;
  confirmButtonLabel: string;
  cancelButtonLabel: string;
  backButtonLabel: string;
  closeButtonLabel: string;
  noBrowseForWbsItems = false;
  noSelect = false;
  noSearchBar = false;
  noCostLibrarySelect = true;
  dialogTitle: string;
  dialogMidTitle: string;
  dialogSubTitle: string;
  dialogTitleArg: string;
  dialogMidTitleArg: string;
  dialogSubTitleArg: string;
  pickChooseButtonLabel: string;
  singleSelectStatusMessage: string;
  searchPlaceholder: string;
  initializeToItemId: string | undefined;
  unitTypeName: string;
  costLibraryId: string;  // can be used to decide which WBSes to make available 
  costLibraryItems: { id: string, description: string, takeoffUnit: string}[]; // undefined means use, otherwise load from costLibrary
  costLibraryAssemblies: { id: string, description: string, unit: string}[]; // undefined means use, otherwise load from costLibrary
}