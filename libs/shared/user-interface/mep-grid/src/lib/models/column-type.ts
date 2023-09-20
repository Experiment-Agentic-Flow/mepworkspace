import { FilterType } from "devextreme/common/grids";

export interface Column {
    filterType: FilterType;
    filterValues: string[];
    dataField: string;
    caption: string;
  }