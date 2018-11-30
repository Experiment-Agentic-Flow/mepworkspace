import { FittingView } from "@hcworkspace/persist";

export interface ConfigureItemTenantView {
    id: string;
    systemMaterialId: string;
    fittingView: FittingView[]; //our tabs with items in them
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;


}

 