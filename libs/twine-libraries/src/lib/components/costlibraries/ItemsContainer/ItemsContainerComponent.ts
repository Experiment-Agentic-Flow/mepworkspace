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

  itemColumns: ItemColumn[] = [
    {field: "code", name: "Item Code", width: "80px"},
    {field: "description", name: "Description", width: "300px"},
    {field: "takeoffUnit", name: "Takeoff Unit", width: "80px"},
    {field: "partNumber", name: "Part Number", width: "100px"},
    {field: "priceCode", name: "Price Code", width: "100px"},
    {field: "note", name: "Note", width: "300px"},
  ]

  get itemsHeight(): string {
    let div = document.getElementById("items-list");
    if (div)
    {
      let top = div.offsetTop;
      let client = window.innerHeight;
      let height = client - top - 128;
      //alert("hey " + top + "  " + client + "  " + height);
      return height + "px";
    }

    return "40px";
  }
}

export class ItemColumn {
  field: string;
  name: string;
  width: string;
}