import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { DxListModule, DxTooltipModule } from 'devextreme-angular';
import { featureScopeFactory } from '../transloco.scope';

@Component({
  selector: 'mep-typical-dropdown',
  templateUrl: './typical-dropdown.component.html',
  styleUrl: './typical-dropdown.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    DxListModule,
    TranslocoDirective,
    TranslocoModule, 
    DxTooltipModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class TypicalDropdownComponent {

  @Output() isCreateNewTypical = new EventEmitter<boolean>();

  existingTypicalItems = [{
    text: 'room 1 very looooooooooooooooooooooooooong text',  id: '1'
  }, {
    text: 'room 2',  id: '2'
  }, {
    text: 'room 3',  id: '3'
  }, {
    text: 'room 4',  id: '4'
  }, {
    text: 'room 5',  id: '5'
  },{
    text: 'room 6',  id: '6'
  }, {
    text: 'room 7',  id: '7'
  }, {
    text: 'room 8',  id: '8'
  }, {
    text: 'room 9',  id: '9'
  }, {
    text: 'room 10',  id: '10'
  }];

  openTypicalsMenu() {
    this.isCreateNewTypical.emit(true);
  }
}
