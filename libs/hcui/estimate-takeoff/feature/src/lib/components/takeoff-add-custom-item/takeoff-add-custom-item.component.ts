import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateCustomItemFormModel, CustomItemDescriptionComponent } from '@hcworkspace/hcui/shared/ui'; 

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss']
})
export class TakeoffAddCustomItemComponent implements OnInit {
  @ViewChild('customItemDescription') customItemDescription: CustomItemDescriptionComponent;

  @Input('isPanelOpen') public isPanelOpen = false;
  @Output() public closeEvent = new EventEmitter<boolean>();

  createCustomItemViewModel: CreateCustomItemFormModel;
  itemForm: FormGroup;
  isFormSubmitted: boolean;

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemForm = this.createFormObject(this.createCustomItemViewModel);
  }

  public static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
      catalogNumber: ''
    };
  }

  closePanel() {
    this.isPanelOpen = false;
    this.closeEvent.emit(true);
  }

  public createFormObject(viewModel: CreateCustomItemFormModel) {
    if (!viewModel)
      return null;

    return this.formBuilder.group({
      description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
      catalogNumber: viewModel.catalogNumber
    });
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    console.log(<string>this.itemForm.value);
    if (this.itemForm.valid) {
      this.clearForm();
    }
  }

  clearForm() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemForm.reset();
    this.isFormSubmitted = false;
    this.customItemDescription.txtItemDescription.nativeElement.focus();
  }

  onOpen() {
    if (this.customItemDescription.txtItemDescription) {
      this.customItemDescription.txtItemDescription.nativeElement.focus();
    }
  }

}
