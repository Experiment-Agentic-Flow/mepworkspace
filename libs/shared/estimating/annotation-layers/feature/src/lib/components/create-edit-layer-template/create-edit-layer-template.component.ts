import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { IndustryType, LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { scopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-create-edit-layer-template',
  templateUrl: './create-edit-layer-template.component.html',
  styleUrls: ['./create-edit-layer-template.component.scss'],
})
export class CreateEditLayerTemplateComponent implements OnInit {
  @Input() layerTemplate: LayerTemplate;

  layerTemplateForm: FormGroup;
  industriesDataSource: DataSource;
  submitted = false;
  layerTemplates$ = this.layersFacade.layerTemplates$;

  constructor(
    public formBuilder: FormBuilder,
    private layersFacade: LayersFacade,
    private transloco: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupIndustriesDataSource();
    this.setupForm();
  }

  private setupForm() {
    this.layerTemplateForm = this.formBuilder.group({
      name: [this.layerTemplate?.name ?? '', Validators.required],
      industries: [this.layerTemplate?.industries ?? null, [this.industriesValidator.bind(this)]],
      description: [this.layerTemplate?.description ?? ''],
    });
  }

  private setupIndustriesDataSource() {
    this.industriesDataSource = new DataSource({
      store: new ArrayStore({
        data: this.getIndustriesData(),
        key: 'key',
      }),
    });
  }

  private getIndustriesData() {
    return [
      {
        key: IndustryType.Mechanical,
        value: this.transloco.translate(`${scopeName}.layerTemplates.mechanical`),
      },
      {
        key: IndustryType.Electrical,
        value: this.transloco.translate(`${scopeName}.layerTemplates.electrical`),
      },
      {
        key: IndustryType.HVAC,
        value: this.transloco.translate(`${scopeName}.layerTemplates.hvac`),
      },
      {
        key: IndustryType.ICT,
        value: this.transloco.translate(`${scopeName}.layerTemplates.ict`),
      },
    ];
  }

  industriesValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;

    if (isEmpty) {
      return { required: true };
    }

    return null;
  }

  onClose() {
    this.submitted = false;
    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  onSaveLayerTemplate() {
    this.submitted = true;
    if (this.layerTemplateForm.invalid) {
      return;
    }

    const layerTemplateToSave: Omit<LayerTemplate, 'id'> = {
      name: this.layerTemplateForm.value.name,
      description: this.layerTemplateForm.value.description,
      industries: this.layerTemplateForm.value.industries,
    };
    this.layersFacade.createLayerTemplate(layerTemplateToSave);

    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.layerTemplateForm.controls;
  }
}
