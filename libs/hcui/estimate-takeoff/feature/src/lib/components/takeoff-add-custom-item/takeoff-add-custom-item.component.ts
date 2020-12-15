import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { CreateCustomItemFormModel, sizeValidator } from '@hcworkspace/hcui/shared/ui';

@Component({
  selector: 'mep-takeoff-add-custom-item',
  templateUrl: './takeoff-add-custom-item.component.html',
  styleUrls: ['./takeoff-add-custom-item.component.scss']
})
export class TakeoffAddCustomItemComponent implements OnInit {
  @ViewChild('itemCatalogDescription') itemCatalogDescription;
  @ViewChild('itemDetails') itemDetails;

  @Input('isPanelOpen') public isPanelOpen = false;
  @Input() isSwissRegion: boolean;
  @Input() isEUContent: boolean;
  @Input() industry: DiscriminatorIndustry;
  materialsList: string[] = [];
  itemTypesList: string[] = [];
  manufacturersList: string[] = [];

  @Output() public closeEvent = new EventEmitter<boolean>();

  createCustomItemViewModel: CreateCustomItemFormModel;
  itemForm: FormGroup;
  isFormSubmitted: boolean;

  public static getEmptyCreateCustomItemViewModel() {
    return <CreateCustomItemFormModel>{
      description: '',
      catalogNumber: '',
      sizeOne: '',
      sizeTwo: '',
      sizeThree: '',
      sizes: [],
      material: null,
      itemType: null,
      manufacturer: null
    };
  }

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemForm = this.createFormObject(this.createCustomItemViewModel);
  }

  closePanel() {
    this.isPanelOpen = false;
    this.closeEvent.emit(true);
  }

  public createFormObject(viewModel: CreateCustomItemFormModel) {
    if (!viewModel) {
      return null;
    }

    return this.formBuilder.group(
      {
        description: [viewModel.description, [Validators.required, Validators.maxLength(100)]],
        catalogNumber: viewModel.catalogNumber,
        sizeOne: viewModel.sizeOne,
        sizeTwo: { value: viewModel.sizeTwo, disabled: !viewModel.sizeOne },
        sizeThree: { value: viewModel.sizeThree, disabled: !viewModel.sizeTwo || !viewModel.sizeOne },
        material: viewModel.material,
        itemType: viewModel.itemType,
        manufacturer: viewModel.manufacturer
      },
      { validators: sizeValidator }
    );
  }

  onFormSubmit() {
    this.isFormSubmitted = true;

    if (this.itemForm.valid) {
      this.clearForm();
    }
  }

  clearForm() {
    this.createCustomItemViewModel = TakeoffAddCustomItemComponent.getEmptyCreateCustomItemViewModel();
    this.itemForm.reset();
    this.isFormSubmitted = false;
    this.itemCatalogDescription.txtItemDescription.nativeElement.focus();
    this.itemDetails.setSizeFieldsDisabled();
  }

  onOpen() {
    this.clearForm();
  }
}
