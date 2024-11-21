import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
  selector: 'mep-takeoff-multiple-duplicate-items',
  standalone: true,
  imports: [CommonModule, DxPopupModule, TranslocoModule],
  templateUrl: './takeoff-multiple-duplicate-items.component.html',
  styleUrl: './takeoff-multiple-duplicate-items.component.scss',
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class TakeoffMultipleDuplicateItemsComponent {
  @Input() visible: boolean;
  @Output() isPopUpOpen = new EventEmitter<boolean>();
  
  closePopUp() {
    this.isPopUpOpen.emit(false);
  } 
}
