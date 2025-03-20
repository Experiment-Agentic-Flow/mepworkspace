import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-new-layer',
  templateUrl: './new-layer.component.html',
  styleUrls: ['./new-layer.component.scss'],
  standalone: false
})
export class NewLayerComponent implements OnInit {
  @Input() layer: LayerNode;
  createLayerForm: FormGroup;
  activeLayers$: Observable<LayerNode[]>;
  submitted = false;
  styles$: Observable<Style[]>;

  readonly eraserIconSrc = this.assetPath('eraser.svg');

  constructor(
    public formBuilder: FormBuilder,
    private layersFacade: LayersFacade,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.createLayerForm = this.formBuilder.group({
      name: [this.layer?.nodeName ?? '', [Validators.required]],
      layerDefaultStyle: [this.layer?.metadata?.styleReferenceId ?? null],
    });
    this.activeLayers$ = this.layersFacade.activeLayers$;
    this.styles$ = this.stateService.jobStyles$;
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.createLayerForm.controls;
  }

  onClose() {
    this.submitted = false;
    this.layersFacade.toggleCreateLayerDialog(false);
  }

  onCreateOrEditLayer() {
    this.submitted = true;
    if (this.createLayerForm.invalid) {
      return;
    }
    if (!this.layer) {
      this.layersFacade.createLayer(this.createLayerForm.value.name, this.createLayerForm.value.layerDefaultStyle);
    } else {
      this.layersFacade.editLayer(
        this.layer.id,
        this.createLayerForm.value.name,
        this.createLayerForm.value.layerDefaultStyle
      );
    }
  }

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in angular.json
    return `/assets/estimation/images/${fileName}`;
  }
}
