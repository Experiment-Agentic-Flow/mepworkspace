import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { Subject } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-replace-assembly',
  templateUrl: './takeoff-replace-assembly.component.html',
  styleUrls: ['./takeoff-replace-assembly.component.scss'],
  imports: [CommonModule, DxPopupModule, TranslocoDirective, DxTooltipModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: { scope: featureScopeName, alias: 'estimateTakeoffFeature' },
    },
  ],
  standalone: true,
})
export class TakeoffReplaceAssemblyComponent implements OnInit, OnDestroy {
  @Input() assemblyToReplace: EstimateLineItem;
  @Output() close = new EventEmitter<void>();

  showReplaceAssemblyDialog = false;
  private readonly unsubscribe$ = new Subject<void>();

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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
