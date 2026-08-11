import { Component, ElementRef, Input, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import {
  LayerNodeChange,
  LayerNodeToCreate,
  LayerNodeToUpdate,
  LayerTemplate,
  LayerTemplateToCreate,
  LayerTemplateToUpdate,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { StateService } from '../../application-services/state.service';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-create-edit-layer-template',
  templateUrl: './create-edit-layer-template.component.html',
  styleUrls: ['./create-edit-layer-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateEditLayerTemplateComponent implements OnInit {
  @Input() layerTemplate: LayerTemplate;

  @ViewChild('layersTableBody') layersTableBody: ElementRef;

  layerTemplateForm: FormGroup<{
    name: FormControl<string>;
    industries: FormControl<string[]>;
    description: FormControl<string>;
    layers: FormArray<
      FormGroup<{ layerId: FormControl<string>; layerName: FormControl<string>; layerStyle: FormControl<string> }>
    >;
  }>;
  industriesDataSource: DataSource;
  submitted = false;
  isDisplayedScrollbarToLayersTableBody = false;
  layerTemplates$ = this.layersFacade.layerTemplates$;
  companyStyles$ = this.stateService.companyStyles$;

  constructor(
    private industriesApi: IndustriesApi,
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
      layers: new FormArray([], this.duplicateLayerNamesValidator.bind(this)),
    });

    if (!this.layerTemplate) {
      // create layer template
      this.addLayerControl();
    } else {
      //edit layer template
      if (Array.isArray(this.layerTemplate.layers) && this.layerTemplate.layers.length > 0) {
        this.layerTemplate.layers.forEach((layer) => {
          this.layers.push(
            new FormGroup({
              layerId: new FormControl(layer.id),
              layerName: new FormControl(layer.name),
              layerStyle: new FormControl(layer.styleId),
            })
          );
        });
      } else {
        // for invalid created layer templates - doesn't contain layers
        this.addLayerControl();
      }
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
    return this.industriesApi.getIndustries().map((industry) => ({
      key: industry.type,
      value: industry.name,
    }));
  }

  industriesValidator(control: AbstractControl) {
    const value = control?.value || [];
    const isEmpty = value.length === 0;

    if (isEmpty) {
      return { required: true };
    }

    return null;
  }

  duplicateLayerNamesValidator(control: AbstractControl) {
    const duplicateIndexes = [];
    const layerNames = control?.value?.map((layer) => layer?.layerName?.toLowerCase());

    layerNames?.forEach((layerName, index) => {
      if (layerName && layerNames.indexOf(layerName) !== index) {
        duplicateIndexes.push(index);
      }
    });

    if (duplicateIndexes.length > 0) {
      return { hasDuplicateLayerNames: { duplicateIndexes: duplicateIndexes } };
    }
    return null;
  }

  addLayerControl() {
    this.layers.push(
      new FormGroup({
        layerId: new FormControl(''),
        layerName: new FormControl(''),
        layerStyle: new FormControl(undefined),
      })
    );

    this.layersTableScrollDown();
    this.setScrollbarToLayersTableBody();
  }

  removeLayerControl(index: number) {
    this.layers.removeAt(index);

    this.setScrollbarToLayersTableBody();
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
      const createLayersNodes: LayerNodeToCreate[] = this.layerTemplateForm.value.layers.map((layer, index) => {
        const createLayer: LayerNodeToCreate = {
          name:
            layer.layerName || `${this.transloco.translate(`${featureScopeName}.layerTemplates.layer`)} ${index + 1}`,
          metadata: { styleReferenceId: layer.layerStyle },
        };
        return createLayer;
      });
      const layerTemplateToCreate: LayerTemplateToCreate = {
        name: this.layerTemplateForm.value.name,
        metadata: {
          description: this.layerTemplateForm.value.description,
          industries: this.layerTemplateForm.value.industries,
        },
        layers: createLayersNodes,
      };
      this.layersFacade.createLayerTemplate(layerTemplateToCreate);
    } else {
      const changedLayerNodes: LayerNodeChange[] = this.layerTemplateForm.value.layers.map((layer, index) => {
        const changedLayer: LayerNodeChange = {
          name:
            layer.layerName || `${this.transloco.translate(`${featureScopeName}.layerTemplates.layer`)} ${index + 1}`,
          metadata: { styleReferenceId: layer.layerStyle },
        };

        if (layer.layerId) {
          // update layer
          changedLayer.id = layer.layerId;
          return changedLayer;
        }

        // create layer
        return changedLayer;
      });

      const deletedLayers = this.layerTemplate.layers
        .filter((layer) => {
          return !this.layerTemplateForm.value.layers.some((layerForm) => layerForm.layerId === layer.id);
        })
        .map(
          (layer) =>
            ({
              deleted: true,
              id: layer.id,
              metadata: { styleReferenceId: layer.styleId },
              name: layer.name,
            }) as LayerNodeToUpdate
        );

      const allChangedLayersNodes = changedLayerNodes.concat(deletedLayers);

      const layerTemplateToUpdate: LayerTemplateToUpdate = {
        id: this.layerTemplate.id,
        name: this.layerTemplateForm.value.name,
        metadata: {
          description: this.layerTemplateForm.value.description,
          industries: this.layerTemplateForm.value.industries,
        },
        layers: allChangedLayersNodes,
      };

      this.layersFacade.updateLayerTemplate(layerTemplateToUpdate);
    }

    this.layersFacade.toggleSaveLayerTemplateDialog();
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.layerTemplateForm.controls;
  }
  get layers() {
    return this.layerTemplateForm.get('layers') as FormArray;
  }

  private layersTableScrollDown() {
    setTimeout(() => {
      this.layersTableBody.nativeElement.scrollTo(0, this.layersTableBody.nativeElement.scrollHeight);
    }, 1);
  }

  private setScrollbarToLayersTableBody() {
    setTimeout(() => {
      this.isDisplayedScrollbarToLayersTableBody =
        this.layersTableBody.nativeElement.scrollHeight > this.layersTableBody.nativeElement.clientHeight;
    }, 1);
  }
}
