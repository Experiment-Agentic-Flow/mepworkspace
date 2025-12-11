import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { featureScopeName } from '../../transloco.scope';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffAssemblyToReplaceGridComponent } from '../takeoff-assembly-to-replace-grid/takeoff-assembly-to-replace-grid.component';
import { TakeoffSelectedReplacementAssemblyGridComponent } from '../takeoff-selected-replacement-assembly-grid/takeoff-selected-replacement-assembly-grid.component';

@Component({
  selector: 'mep-takeoff-replace-assembly',
  templateUrl: './takeoff-replace-assembly.component.html',
  styleUrls: ['./takeoff-replace-assembly.component.scss'],
  imports: [CommonModule, DxPopupModule, TranslocoDirective, DxTooltipModule, TakeoffAssemblyToReplaceGridComponent, TakeoffSelectedReplacementAssemblyGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, alias: 'estimateTakeoffFeature' },
    },
  ],
  standalone: true,
})
export class TakeoffReplaceAssemblyComponent implements OnInit {
  @Input() assemblyToReplace: EstimateLineItem;
  @Output() close = new EventEmitter<void>();

  selectedReplacementAssembly: EstimateLineItem = <EstimateLineItem>{ id: null };
  showReplaceAssemblyDialog = false;

  ngOnInit(): void {
    this.showReplaceAssemblyDialog = true;
  }

  onClose(): void {
    this.showReplaceAssemblyDialog = false;
    this.close.emit();
  }

  onReplaceAssembly(): void {
    // TODO: Implement replace assembly logic
    this.onClose();
  }
}
