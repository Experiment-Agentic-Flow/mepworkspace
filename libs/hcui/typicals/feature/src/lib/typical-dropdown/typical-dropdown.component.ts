import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoDirective, TranslocoModule } from '@ngneat/transloco';
import { DxDropDownButtonComponent, DxDropDownButtonModule, DxListModule, DxTooltipModule } from 'devextreme-angular';
import { featureScopeFactory } from '../transloco.scope';
import { Observable } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import { TypicalsService } from '@hcworkspace/hcui/typicals/data-access';

@Component({
  selector: 'mep-typical-dropdown',
  templateUrl: './typical-dropdown.component.html',
  styleUrl: './typical-dropdown.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    DxDropDownButtonModule,
    DxListModule,
    DxTooltipModule,
    TranslocoDirective,
    TranslocoModule
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class TypicalDropdownComponent implements OnInit {
  @ViewChild(DxDropDownButtonComponent, { static: false }) dropDownButton: DxDropDownButtonComponent;

  @Input() disableButton$: Observable<boolean>;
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
  dataSource: DataSource;

  constructor(
    private typicalsService: TypicalsService,
  ) {}

  ngOnInit() {
    this.dataSource = this.typicalsService.getDataSourceConfiguration(this.dataSource);
  }

  openTypicalsMenu() {
    this.isCreateNewTypical.emit(true);
    this.dropDownButton.instance.close();
  }

  itemClick() {
    this.dropDownButton.instance.close();
  }
}
