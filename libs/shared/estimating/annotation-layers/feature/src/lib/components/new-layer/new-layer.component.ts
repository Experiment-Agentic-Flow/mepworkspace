import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Layer } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-new-layer',
  templateUrl: './new-layer.component.html',
  styleUrls: ['./new-layer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NewLayerComponent implements OnInit {
  @Input() layer: Layer;
  createLayerForm: FormGroup;
  activeLayers$: Observable<Layer[]>;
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
      name: [this.layer?.name ?? '', [Validators.required]],
      layerDefaultStyle: [this.layer?.styleId ?? null],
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
