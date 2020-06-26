import { Component } from "@angular/core";

@Component({
    selector: "panel-toolbar",
    templateUrl: "./panel-toolbar.component.html",
    styleUrls: [
        "./panel-toolbar.component.css"
    ]
})
export class PanelToolbarComponent {
    // TODO: Input
    items = [
        {
            "name": "columnsPanel",
            "caption": "Columns Panel",
            "order": 7,
            "icon": "info",
            "target": "viewEditor",
            "visible": false
        }
    ];

    toolbarClick(name: string): void {
        if (name == 'toggle') {
            console.log("TODO: Expand/collapse")
        } else {
            let ind = 0;
            for (; ind < this.items.length; ind++) {
                if (this.items[ind].name == name) {
                    break;
                }
            }

            if (ind != this.selectedIndex) {
                this.selectedIndex = ind;
                //this.items[ind].visible = true;
                console.log(`TODO: De/select ${name} at ${ind}`)
            }
        }
    }

    private selectedIndex = -1;
}