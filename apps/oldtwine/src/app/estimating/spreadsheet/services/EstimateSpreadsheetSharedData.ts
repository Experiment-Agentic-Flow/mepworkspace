import { Injectable } from '@angular/core'
import { ParamMap } from '@angular/router'

/**
 * Provides a class that allows estimate state data to be shared
 * among the components of the EstimateSpreadsheetModule.
 */
@Injectable({ providedIn: "root" })
export class EstimateSpreadsheetSharedData {
    // DVR: I assume these two will be reformulated to meet TWINE's needs rather than ProjectSight's...
    //public organizationId: string;
    //public projectId: number;
    public estimateId: number;

    public populateFromParamMap(map: ParamMap): void {
        //this.organizationId = Object.throwIfUndefined(map.get("organizationId"));
        //this.projectId = parseInt(Object.throwIfUndefined(map.get("projectId")));
        this.estimateId = parseInt(Object.throwIfUndefined(map.get("estimateId")));
    }
}