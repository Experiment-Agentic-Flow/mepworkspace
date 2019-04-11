import { Component, Input } from "@angular/core"

@Component({
    selector: 'admin-title',
    templateUrl: './AdminTitleComponent.html',
    styleUrls: [
        "./AdminTitleComponent.css"
    ]
})
export class AdminTitleComponent {
    @Input() title: string;
    @Input() id: string = "admin-title-text";
}
