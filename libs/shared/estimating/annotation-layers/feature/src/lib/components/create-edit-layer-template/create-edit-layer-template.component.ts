import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { IndustryType, LayerNode, LayerTemplate } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { scopeName } from '../../transloco.scope';
import { StateService } from '../../application-services/state.service';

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
  styles$ = this.stateService.styles$;

  constructor(
    private layersFacade: LayersFacade,
    private stateService: StateService,
    private transloco: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setupIndustriesDataSource();
    this.setupForm();
  }

  private setupForm() {
    this.layerTemplateForm = new FormGroup({
      name: new FormControl(this.layerTemplate?.name ?? '', Validators.required),
      industries: new FormControl(this.layerTemplate?.industries ?? null, [this.industriesValidator.bind(this)]),
      description: new FormControl(this.layerTemplate?.description ?? ''),
      layers: new FormArray([]),
    });

    if (!this.layerTemplate) {
      this.addLayerControl();
    }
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

  addLayerControl() {
    this.layers.push(new FormGroup({ layerName: new FormControl(''), layerStyle: new FormControl(undefined) }));
  }

  removeLayerControl(index: number) {
    this.layers.removeAt(index);
  }

  onClose() {
    this.submitted = false;
    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  // TODO: de facut metoda unica pt create si edit
  onSaveLayerTemplate() {
    this.submitted = true;
    if (this.layerTemplateForm.invalid) {
      return;
    }
    const parsedLayers = (this.layerTemplateForm.value.layers as []).map(
      (layer: { layerName: string; layerStyle: string }, index) => {
        const parsedLayer: LayerNode = {
          id: undefined,
          treeId: undefined,
          forestId: undefined,
          nodeName: layer.layerName || `${this.transloco.translate(`${scopeName}.layerTemplates.layer`)} ${index + 1}`,
          metadata: { styleReferenceId: layer.layerStyle },
        };
        return parsedLayer;
      }
    );

    const layerTemplateToSave: Omit<LayerTemplate, 'id'> = {
      name: this.layerTemplateForm.value.name,
      description: this.layerTemplateForm.value.description,
      industries: this.layerTemplateForm.value.industries,
      layers: parsedLayers,
    };

    // TODO: de facut metoda unica pt create si edit
    this.layersFacade.createLayerTemplate(layerTemplateToSave);

    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.layerTemplateForm.controls;
  }
  get layers() {
    return this.layerTemplateForm.get('layers') as FormArray;
  }
}
