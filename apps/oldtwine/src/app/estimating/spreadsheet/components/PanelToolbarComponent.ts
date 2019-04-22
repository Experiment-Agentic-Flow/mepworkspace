import { Component, OnInit } from "@angular/core";
import { MessageService } from "../../../../common/messaging/MessageService"

@Component({
    selector: "panel-toolbar",
    templateUrl: "./PanelToolbarComponent.html",
    styleUrls: [
        "./PanelToolbarComponent.css"
    ]
})
export class PanelToolbarComponent implements OnInit {

    items = [
        {
            "name": "columnsPanel",
            "caption": "Columns Panel",
            "order": 7,
            "icon": "view_column",
            "target": "viewEditor",
            "visible": false
        },
        {
            "name": "search",
            "caption": "Search",
            "order": 0,
            "icon": "search",
            "target": "divSearchPanel"
        },
        {
            "name": "addItems",
            "caption": "Cost Library",
            "order": 1,
            "icon": "add",
            "target": "addItemsPanel"
        },
        {
            "name": "wbsTypes",
            "caption": "Wbs Types",
            "order": 2,
            "icon": "info",
            "target": "wbsTypesListPanel"
        },
        {
            "name": "addContact",
            "caption": "Add Contact",
            "order": 3,
            "icon": "group_add",
            "target": "divContactPanel"
        },
        {
            "name": "barChart",
            "caption": "Bar Chart",
            "order": 4,
            "icon": "insert_chart",
            "target": "divBarChartPanel"
        },
        {
            "name": "lineChart",
            "caption": "Line Chart",
            "order": 5,
            "icon": "show_chart",
            "target": "divLineChartPanel"
        },
        {
            "name": "print",
            "caption": "Print",
            "order": 6,
            "icon": "print",
            "target": "divPrintPanel"
        }
    ];

    private mappedItems: any;

    private selectedItem: any;

    constructor(private messageService: MessageService) {
    }

    ngOnInit(): void {
        console.log("PanelToolbarComponent ngOnInit");
        this.mappedItems = new Map<string, any>();

        // Create a mapped array of items
        for (let item of this.items) {
            this.mappedItems.set(item.name, item);
        }
    }

    toolbarClick(name): void {
        switch (name) {
            case "toggle":
                {
                    // make the selected item (if any) visible so the icon is highlighted
                    let item = this.selectedItem;

                    if (item == null) {
                        item = this.items[0];
                    }

                    if (item != null) {
                        item.visible = true;
                    }

                    // this mode hides whatever the current panel is
                    this.messageService.sendMessage({
                        id: "",
                        type: "item.target" + ".show",
                        content: null
                    });
                    break;
                }
            default:
                {
                    // Get the current item
                    let item = this.getCurrentItem(name);

                    // use a 'juggling' check, the compiler will try and coerce undefined into null
                    if (item == null) {
                        return;
                    }

                    let message = item.target + (item.visible ? ".hide" : ".show");

                    // Change the style on the selected item
                    item.visible = !item.visible;

                    // preserve the selection even if the item is hidden
                    if (item.visible) {
                        this.selectedItem = item;
                    }

                    // this mode hides whatever the current panel is
                    this.messageService.sendMessage({
                        id: "",
                        type: message,
                        content: null
                    });
                    break;
                }
        }
    }

    private getCurrentItem(name: string) {
        if (this.selectedItem && this.selectedItem.name === name) {
            return this.selectedItem;
        }

        // find the selected item
        return this.mappedItems.get(name);
    }
}
