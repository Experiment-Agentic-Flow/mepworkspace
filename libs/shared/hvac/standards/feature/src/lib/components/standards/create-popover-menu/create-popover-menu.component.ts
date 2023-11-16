import { Component, HostListener, Output, EventEmitter, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { featureScopeFactory } from '../../../transloco.scope';

@Component({
    selector: 'create-popover-menu',
    templateUrl: './create-popover-menu.component.html',
    styleUrls: ['./create-popover-menu.component.scss'],
    standalone: true,
    imports: [TranslocoModule, NgClass],
    providers: [
      {
        provide: TRANSLOCO_SCOPE,
        useFactory: featureScopeFactory,
        multi: true,
      }
    ]
})
// This component is necessary to enable the hide menu fuctionality when the user clicks outside the menu area,
// since clickInside and clickout are 'locked' to the component 'surface'
export class CreatePopoverMenuComponent {
  @Output() onOutsideClick = new EventEmitter(); // Used to hide the menu, triggered when the user clicks outside the component or on one of the menu items
  @Output() onAddStandardClick = new EventEmitter();  // Triggered when the user clicks the Add Standard menu item
  @Output() onAddPressureClick = new EventEmitter(); // Triggered when the user clicks the Add Pressure menu item
  @Input() isAddPressureDisabled = true; // used to disable the Add Pressure menu item
  private clickedInside = true;

  constructor() {}

  @HostListener('click')
  clickInside() {
    this.clickedInside = true;
  }

  @HostListener('document:click', ['$event'])
  clickout() {
    // If the user clicks outside, only clickout is called, so we can hide the dialog
    // If the user clicks inside, both clickInside and clickout are called
    if (!this.clickedInside) {
      this.onOutsideClick?.emit();
    }
    this.clickedInside = false;
  }

  openAddStandardDialog(): void {
    this.onOutsideClick?.emit();
    this.onAddStandardClick?.emit();
  }

  openAddPressureDialog(): void {
    this.onOutsideClick?.emit();
    this.onAddPressureClick?.emit();
  }
}
