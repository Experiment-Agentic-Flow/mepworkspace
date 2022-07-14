import { Component, Input } from "@angular/core"

@Component({
    selector: "twineworkspace-empty-state",
    templateUrl: "./empty-state.component.html",
    styleUrls: [ "./empty-state.component.css" ]
})
export class EmptyStateComponent {
    @Input() id: string;
    // TODO: Input if icon isn't emptystateitem
    @Input() isHorizontal: boolean = true;
    @Input() title: string;
    @Input() maxTextWidth: string;
    @Input() innerText: string;
    @Input() innerHtml: string;
}