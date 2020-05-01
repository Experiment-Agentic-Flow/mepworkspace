// Simple component for testing FlexGrid related functionality w/o using our real components
import { Component, ViewChild } from "@angular/core";
import { FlexGrid } from "@grapecity/wijmo.grid";

@Component({
  selector: 'test-grid',
  templateUrl: './test-grid.component.html'
})
export class TestGridComponent {
  @ViewChild('flex', { static: false }) flexGrid: FlexGrid;

  columns: any[] = [];
  data: any[] = [];

  initialize(flex: FlexGrid) {
    // TODO: Extra init here
    //console.log("TestGridComponent.initialize")
  }
}