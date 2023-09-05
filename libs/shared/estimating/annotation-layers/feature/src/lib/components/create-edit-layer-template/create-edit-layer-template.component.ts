import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import {
  IndustryType,
  LayerNodeToCreate,
  LayerTemplate,
  LayerTemplateToCreate,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';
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
  companyStyles$ = this.stateService.companyStyles$;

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

  private getIndustriesData(): { key: string; value: string }[] {
    const industries = Object.keys(IndustryType).map((key) => {
      return {
        key: key,
        value: this.transloco.translate(`${scopeName}.layerTemplates.${key.toLowerCase()}`),
      };
    });

    return industries;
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

  onSaveLayerTemplate() {
    this.submitted = true;
    if (this.layerTemplateForm.invalid) {
      return;
    }

    if (!this.layerTemplate) {
      const createLayersNodes: LayerNodeToCreate[] = (this.layerTemplateForm.value.layers as []).map(
        (layer: { layerName: string; layerStyle: string }, index) => {
          const createLayer: LayerNodeToCreate = {
            nodeName:
              layer.layerName || `${this.transloco.translate(`${scopeName}.layerTemplates.layer`)} ${index + 1}`,
            metadata: { styleReferenceId: layer.layerStyle },
          };
          return createLayer;
        }
      );
      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: this.layerTemplateForm.value.name,
        metadata: {
          description: this.layerTemplateForm.value.description,
          industries: this.layerTemplateForm.value.industries,
        },
        layers: createLayersNodes,
      };
      this.layersFacade.createLayerTemplate(layerTemplateToCreate);
    }

    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.layerTemplateForm.controls;
  }
  get layers() {
    return this.layerTemplateForm.get('layers') as FormArray;
  }
}
