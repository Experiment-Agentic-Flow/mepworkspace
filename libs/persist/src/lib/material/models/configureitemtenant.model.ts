import { FittingView } from "./configureitem.model";

export interface ConfigureItemTenantView {
    id: string;
    systemMaterialId: string;
    fittingView: FittingView[]; //our tabs with items in them
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;


}

 