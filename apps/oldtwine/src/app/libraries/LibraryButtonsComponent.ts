import { Component, Input, Output, EventEmitter } from "@angular/core"
import { StringPair } from "app/estimating/StringPair"

// TODO: Share it w/ other app components
@Component({
    selector: 'library-buttons',
    templateUrl: './LibraryButtonsComponent.html',
    styleUrls: [
        "./LibraryButtonsComponent.css"
    ]
})
export class LibraryButtonsComponent {
    @Input() breadcrumbItems: StringPair[];
    @Input() icons: string[];
    @Input() buttonText: string;
    @Output() buttonClicked = new EventEmitter();

    onButton() {
        this.buttonClicked.next();
    }
}
