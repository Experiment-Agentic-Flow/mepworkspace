import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: 'mep-checkbox-dropdown',
  templateUrl: './checkbox-dropdown.component.html',
  styleUrl: './checkbox-dropdown.component.scss',
})
export class CheckboxDropdownComponent {

  @Input() config: any;
  @Output() selectionChange: EventEmitter<[]> = new EventEmitter<[]>();
  dropdownOpen = false;

}
