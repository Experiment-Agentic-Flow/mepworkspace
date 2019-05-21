import { Component, Input, ViewChild } from "@angular/core"
import { LibraryDataVM } from "apps/twineui/src/app/viewModel/librarydata";
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { RowHelper } from '../../../utils/row-helper/row-helper';

@Component({
    selector: "items-container",
    templateUrl: "./ItemsContainerComponent.html",
    styleUrls: [
        "./ItemsContainerComponent.css"
    ]
})
export class ItemsContainerComponent {

  @Input() library: LibraryDataVM;

  selected : Selected = new Selected();

  itemColumns: ItemColumn[] = [
    {field: "code", name: "Item Code", width: "100px"},
    {field: "description", name: "Description", width: "370px"},
    {field: "takeoffUnit", name: "Unit", width: "130px"},
    {field: "partNumber", name: "Part #", width: "100px"},
    {field: "priceCode", name: "Price Code", width: "100px"},
    {field: "note", name: "Note", width: "300px"},
  ];

  get itemsHeight(): string {
    let div = document.getElementById("items-list");
    if (div) {
      /*
      if (this.selected.scrollY != 0) {
        div.scrollTop = this.selected.scrollY;
        //console.log("setting scrollTop to " + this.selected.scrollY);
        this.selected.scrollY = 0;
      }
      */

      let top = div.offsetTop;
      let client = window.innerHeight;
      let height = client - top - 128;
      if (height < 200) {
        return "200px";
      }
      else {
        //console.log("setting items-list height to " + height);
        return height + "px";
      }
    }

    //console.log("setting items-list height to 200px");
    return "200px";
  }

  get itemFormHeight(): string {
    let div = document.getElementById("item-form");
    if (div) {
      let top = div.offsetTop;
      let client = window.innerHeight;
      let height = client - top - 128;
      //console.log("setting item-form height to " + height);
      return height + "px";
    }

    //console.log("setting item-form height to 200px");
    return "200px";
  }

  constructor(private rowHelper: RowHelper){
    this.rowHelper.reset();
  }

  onFocusOut(){
    this.rowHelper.hilitingRow = undefined;
  }
}

export class Selected {
  item: ItemVM = null;
  //scrollY: number = 0;
}

export class ItemColumn {
  field: string;
  name: string;
  width: string;
}