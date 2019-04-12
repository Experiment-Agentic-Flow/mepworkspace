import { Component, Input, ViewChild } from "@angular/core"
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";

@Component({
    selector: "items-container",
    templateUrl: "./ItemsContainerComponent.html",
    styleUrls: [
        "./ItemsContainerComponent.css"
    ]
})

export class ItemsContainerComponent {

  @Input() library: LibraryDataVM;

}
