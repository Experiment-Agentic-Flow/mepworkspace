import { Component, Input } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
// import { Location } from "@angular/common";
// import { OnInit } from "@angular/core";
// import { ActivityFeedsByRange } from "app/estimating/ActivityFeedsByRange";
// import { ActivityFeedUtils } from "app/estimating/ActivityFeedUtils";
// import { ActivityServiceClient } from "app/estimating/serviceClients/ActivityServiceClient";
// import { ActivityFeedDto } from "common/dto/ActivityFeed";
// import { AuditChangeType } from "common/dto/AuditChangeType";
// import { UserAuditEntriesDto } from "common/dto/UserAuditEntries";
// import { DateTimeFormats } from "common/localization/DateTimeFormats";
import { LocalizationManager } from "../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager";
// import { NomenclatureItems, NomenclatureManager } from "common/localization/NomenclatureManager";
// import { UserSystems } from "common/utilities/UserSystems";
// import { EstimateDto } from "estimating/dto/Estimate";
// import { ProjectDto } from "estimating/dto/Project";
// import { EstimateServiceClient } from "estimating/serviceClients/EstimateServiceClient";
// import { ProjectServiceClient } from "estimating/serviceClients/ProjectServiceClient";
// import { BehaviorSubject } from "rxjs";
// import { Key } from "wijmo/wijmo";
import { DropdownItem } from "../../../common/components/BaseDropdown"

@Component({
    selector: 'system-level-table',
    templateUrl: './SystemLevelTableComponent.html',
    styleUrls: [
        "./SystemLevelTableComponent.css",
        "../../dashboard/DashboardComponent.css"
    ]
})
export class SystemLevelTableComponent {

    nomenclature = {
        title: "SYSTEM-LEVEL TABLES",
    }

    @Input() NomenTitle: string;
    menuItems: DropdownItem[] = [];
    getElementText = LocalizationManager.getElementText;

    libraryTypes = [
        {
            type: "cost", name: "Cost Types",status:true, elements: [
                {name:'Cost Type Table',action:'newPage',route:'/libraries/cost/costtypetable'}]
        },
        {
            type: "wbs", status: true, name: "Work Breakdown Structures (WBS)"},
        { type: "units", status: true, name: "Units" },
        { type: "formula", status: true, name: "Formulas" },
        { type: "labor", status: true, name: "Labor Definition & Rates" },
        { type: "equipment", status: true,name: "Equipment Definition & Rates" },
        { type: "markup", status: true, name: "Markups,Taxes & Bonds" },
        { type: "subcontractor", status: true, name: "Subs & Suppliers Rates" }
    ];

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router) {}
//TODO IN FUTURE ITERATION
    //ngOnInit() {
    //    let item = new DropdownItem(this.getElementText("SystemLevelTableComponent_ImportExistingCostLibrary"));
    //    item.action = () => this.router.navigate([`/libraries`]);
    //    this.menuItems.push(item);

    //    item = new DropdownItem(this.getElementText("SystemLevelTableComponent_StartFromScratch"));
    //    item.action = () => this.router.navigate([`/libraries`]);
    //    this.menuItems.push(item);
    //}
}
