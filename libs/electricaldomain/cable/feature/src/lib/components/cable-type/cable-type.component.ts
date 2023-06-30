import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, CableType, CableTypeOptions, CableTypeSelectionOption } from "../../../../../data-access/src/lib/+state/cable.models";
import { setCableType } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
  selector: 'mep-cable-type',
  templateUrl: './cable-type.component.html',
  styleUrls: ['./cable-type.component.scss', '../cable/cable.component.scss'],
})
export class CableTypeComponent implements OnInit {
  constructor(private readonly store: Store<CableEntity>) {
    this.isValidCableType = true;
  }

  @Input() cableType: CableType  | undefined;
  @Input() cableTypeOptions: CableTypeOptions | undefined;

  @Output() isValid = new EventEmitter();

  isValidCableType : boolean;

  ngOnInit(): void {
    this.isValidCableType = this.isCableTypePresentInCableTypeSelectionOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidCableType);
  }

  showCableTypeForm(): boolean {
      return this.cableType !== undefined && 
        this.cableTypeOptions !== undefined && this.cableTypeOptions.id !== undefined && this.cableTypeOptions.id.availableOptions !== undefined &&
        this.cableTypeOptions.id.availableOptions.some(cableTypeSelectionOption => cableTypeSelectionOption.available);
  }

  onUpdateCableType(): void {
    console.log("Entered the \"onUpdateCableType\" function");

    console.log("Called the \"setCableType\" action");
    this.store.dispatch(setCableType({cableType: this.cableType!}));

    this.isValidCableType = this.isCableTypePresentInCableTypeSelectionOptions();

    // Update the isValid output
    this.isValid.emit(this.isValidCableType);
  }

  isCableTypePresentInCableTypeSelectionOptions(): boolean {
    return this.cableTypeOptions!.id.availableOptions.some(cableTypeSelectionOption => cableTypeSelectionOption.value === this.cableType!.id)!;
  }

  cableTypeValidationError(): string {
    return "The Cable Type with id: " + this.cableType!.id + " is not present in the list of available cable types.";
  }

  cableTypeSelectionOptionFullDescription(cableTypeSelectionOption: CableTypeSelectionOption): string {
    var cableTypeSelectionOptionFullDescription = cableTypeSelectionOption.description + " - " +  this.cableTypeSelectionOptionMaterialAbbreviation(cableTypeSelectionOption.material);

    cableTypeSelectionOption.codes.forEach(code => {
      cableTypeSelectionOptionFullDescription +=  " " + code + ","
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last code)
    cableTypeSelectionOptionFullDescription = cableTypeSelectionOptionFullDescription.slice(0,-1);

    return cableTypeSelectionOptionFullDescription;
  }

  cableTypeSelectionOptionMaterialAbbreviation(material: string): string {
    switch (material) {
      case "Copper":
        return "Cu";
      case "Aluminium":
        return "Al";
      default:
        return material;
    }
  }

  // The Cable Type Select Title, acts as a Tooltip.
  cableTypeSelectTitle(): string {
    var selectedCableTypeSelectionOption = this.getSelectedCableTypeSelectionOption();

    return selectedCableTypeSelectionOption !== undefined ? this.cableTypeSelectionOptionFullDescription(selectedCableTypeSelectionOption) : "";
  }

  getSelectedCableTypeSelectionOption(): CableTypeSelectionOption | undefined {
    return this.cableTypeOptions!.id.availableOptions.find(cableTypeSelectionOption => cableTypeSelectionOption.value === this.cableType!.id);
  }
}