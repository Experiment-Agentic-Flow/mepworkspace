import { Component, Input, OnInit } from '@angular/core';
import { createColumnOptions, createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-manage-annotation-layer',
  templateUrl: './manage-annotation-layer.component.html',
  styleUrls: ['./manage-annotation-layer.component.scss'],
})
export class ManageAnnotationLayerComponent implements OnInit {
  @Input() isSliderOpened: boolean;

  name = createColumnOptions({
    dataField: 'name',
    cssClass: 'read-only-cell',
    allowSorting: false,
    width: '60%',
    caption: this.translocoService.translate('layersFeature.manageLayer.name'),
  });

  defaultStyle = createColumnOptions({
    dataField: 'defaultStyle',
    cssClass: 'read-only-cell',
    allowSorting: false,
    width: '40%',
    caption: this.translocoService.translate('layersFeature.manageLayer.defaultStyle'),
  });

  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.name, this.defaultStyle],
  });

  constructor(private stateService: StateService, private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.gridOptions.editing.allowUpdating = false;
  }

  onCancel() {
    this.stateService.toggleManageLayerSlider$.next(false);
  }
}
