import { Component, Input } from "@angular/core";

/**
 * WORK IN PROGRESS
 */
@Component({
  // tslint:disable-next-line: component-selector
  selector: "simple-combo-box",
  templateUrl: "./simple-combo-box.component.html",
  styleUrls: ["./simple-combo-box.component.css"],
  standalone: false
})
export class SimpleComboBoxComponent {

  @Input() validator: (value: string) => string | undefined;
  @Input() formatter: (value: any) => string;
  @Input() selectedItem: any;
  @Input() itemsSource: any[];
}
