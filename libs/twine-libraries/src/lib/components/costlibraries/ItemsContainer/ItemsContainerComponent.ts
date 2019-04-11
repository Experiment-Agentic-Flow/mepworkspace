import { Component, Input, ViewChild } from "@angular/core"
import { LibraryDataDto } from "apps/twineui/src/app/dto/librarydata";

@Component({
    selector: "items-container",
    templateUrl: "./ItemsContainerComponent.html",
    styleUrls: [
        "./ItemsContainerComponent.css"
    ]
})

export class ItemsContainerComponent {

  @Input() library: LibraryDataDto;

}
