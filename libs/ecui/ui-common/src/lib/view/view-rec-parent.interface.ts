// Not really sure about this - the idea is that any type of record in the grid has a parent.
// This is helpful for locating a master list of fieldinfos approriate for the data in the grid
// For now, the parent of grid is:
//      EstimateItem -> Estimate
//      WbsItem -> WbsType
//      WbsType -> Estimate
//      CostType -> Estimate
//
export interface ViewRecParent {
  id: string; // unique id of container
  name: string;

  getAllChildren(recTypeId?: string);
}
