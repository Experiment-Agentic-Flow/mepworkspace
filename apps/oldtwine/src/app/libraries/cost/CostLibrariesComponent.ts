import { Component } from "@angular/core"
import { Router } from "@angular/router"
import { LocalizationManager } from "../../../../../../libs/twine-libraries/src/lib/common/localization/LocalizationManager"
import { DropdownItem } from "../../../common/components/BaseDropdown"
import { EstimateServiceClient } from "../../estimating/serviceClients/EstimateServiceClient"
import { EstimateDto } from '../../estimating/dto/Estimate'
import { DateTimeFormats } from "../../../../../../libs/twine-libraries/src/lib/common/localization/DateTimeFormats"
import { MoreKeys } from "libs/twine-libraries/src/lib/common/MoreMenuComponent";

@Component({
    selector: "cost-libraries",
    templateUrl: "./CostLibrariesComponent.html",
    styleUrls: [
        "./CostLibrariesComponent.css",
        "../../dashboard/DashboardComponent.css"
    ]
})
export class CostLibrariesComponent {

    nomenclature = {
        title: "COST LIBRARIES",
    }
    menuItems: DropdownItem[] = [];
    moreItems: DropdownItem[] = [];
    getElementText = LocalizationManager.getElementText;
    libraries: EstimateDto[];

    constructor(
        private readonly router: Router,
        private readonly client: EstimateServiceClient,
        public readonly dateTimeFormats: DateTimeFormats,
    ) { }

    ngOnInit() {
        let item = new DropdownItem(this.getElementText("CostLibrariesComponent_ImportExistingCostLibrary"));
        item.action = () => this.router.navigate([`/libraries`]);
        this.menuItems.push(item);

        item = new DropdownItem(this.getElementText("CostLibrariesComponent_StartFromScratch"));
        item.url = "/libraries/costs/create";
        this.menuItems.push(item);

        let moreMenuItems = new DropdownItem(LocalizationManager.getElementText("Generic_Delete"));
        moreMenuItems.key = MoreKeys.Delete;
        this.moreItems.push(moreMenuItems);

        this.client.getCostLibraries().subscribe(
            data => {
                let lib = new EstimateDto();
                lib.id = 0;
                lib.isCostLibrary = true;
                lib.name = "Sample Cost Library";
                lib.createdBy = "Trimble Inc.";
                lib.lastModifiedOn = new Date(2019, 0, 13, 11, 23, 0);
                //Date.parse("Jan 14 2019 05:23:00 PM");
                data.push(lib);
                this.libraries = data;
            },
            error => this.client.logError("Error getting cost libraries", error)
        );
    }

    moreClicked(key: string, costLibraryItem: EstimateDto) {
        if (key == "delete")
            this.delete(costLibraryItem);
    }

    delete(costLibraryItem: EstimateDto) {
        {
            this.client.delete(Object.throwIfUndefined(costLibraryItem.id)).subscribe(
                data => {
                    this.libraries.findAndRemove(es => es.id === costLibraryItem.id);
                },
                error => this.client.logError(`Error deleting cost library: ${costLibraryItem.name}`, error)
            );
        }
    }
}
