import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateCustomItemFormModel } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss']
})
export class TakeoffAddCustomItemComponent implements OnInit {
  @ViewChild('itemCatalogDescription') itemCatalogDescription;

  @Input('isPanelOpen') public isPanelOpen = false;
  @Output() public closeEvent = new EventEmitter<boolean>();

  createCustomItemViewModel: CreateCustomItemFormModel;
  itemCatalogDescriptionForm: FormGroup;
  isFormSubmitted: boolean;

  public static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
      catalogNumber: ''
    };
  }

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemCatalogDescriptionForm = this.createFormObject(this.createCustomItemViewModel);
  }

  closePanel() {
    this.isPanelOpen = false;
    this.closeEvent.emit(true);
  }

  public createFormObject(viewModel: CreateCustomItemFormModel) {
    if (!viewModel) {
      return null;
    }

    return this.formBuilder.group({
      description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
      catalogNumber: viewModel.catalogNumber
    });
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    console.log(this.itemCatalogDescriptionForm.value);
    if (this.itemCatalogDescriptionForm.valid) {
      this.clearForm();
    }
  }

  clearForm() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemCatalogDescriptionForm.reset();
    this.isFormSubmitted = false;
    this.itemCatalogDescription.txtItemDescription.nativeElement.focus();
  }

  onOpen() {
    this.clearForm();
  }
}
