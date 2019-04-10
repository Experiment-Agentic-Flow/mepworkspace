import { Component, Input, ViewChild } from "@angular/core"
import { LibraryItem } from '../../../containers/cost-library/cost-library.component';

@Component({
    selector: "items-container",
    templateUrl: "./ItemsContainerComponent.html",
    styleUrls: [
        "./ItemsContainerComponent.css"
    ]
})

export class ItemsContainerComponent {

  @Input() items: LibraryItem[];

}
