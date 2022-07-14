import { Component, Input } from "@angular/core"

@Component({
    selector: "twineworkspace-empty-state",
    templateUrl: "./empty-state.component.html",
    styleUrls: [ "./empty-state.component.css" ]
})
export class EmptyStateComponent {
    @Input() id: string;
    @Input() isHorizontal: boolean = true;
    @Input() title: string;
    @Input() text: string;
}