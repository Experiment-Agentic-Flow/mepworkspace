import { Component, Input, ViewChild } from "@angular/core"
import { TabsComponent } from "../../../common/tabs/TabsComponent"
import { WbsVM } from "apps/twineui/src/app/viewModel/wbs";
import { ItemVM } from "apps/twineui/src/app/viewModel/item";

@Component({
    selector: "wbs-row",
    templateUrl: "./wbs-row.html",
    styleUrls: [
        "./wbs-row.css"
    ]
})
export class WbsRowComponent {

    @Input() wbs: WbsVM;
    @Input() item: ItemVM;

}
