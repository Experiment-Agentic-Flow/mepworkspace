import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Style } from '@hcworkspace/data-models/estimate-models';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-new-layer',
  templateUrl: './new-layer.component.html',
  styleUrls: ['./new-layer.component.scss']
})
export class NewLayerComponent implements OnInit {
  createLayerForm: FormGroup;
  activeLayers$: Observable<LayerNode[]>;
  submitted = false;
  styles$ : Observable<Style[]>;
  @Input() layer: LayerNode;
  constructor(
    public formBuilder: FormBuilder,
    private layersFacade: LayersFacade,
    private stateService: StateService) { }

  ngOnInit(): void {
    this.createLayerForm = this.formBuilder.group({
      name: [this.layer?.nodeName ?? '', [Validators.required, this.blankSpaceValidator]],
      layerDefaultStyle: [this.layer?.metadata?.styleReferenceId ?? null],
    });
    this.activeLayers$ = this.layersFacade.activeLayers$;
    this.styles$ = this.stateService.styles$;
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
    if(!this.layer){
      this.layersFacade.createLayer(this.createLayerForm.value.name, this.createLayerForm.value.layerDefaultStyle);
    }
    else{
      this.layersFacade.editLayer(this.createLayerForm.value.name, this.createLayerForm.value.layerDefaultStyle);
    }

  }

  blankSpaceValidator(control: AbstractControl) {
    const isBlankspace = ((control && control.value && control.value.toString()) || '').trim().length === 0;

    return isBlankspace ? { "required": true } : null;
  }
}
