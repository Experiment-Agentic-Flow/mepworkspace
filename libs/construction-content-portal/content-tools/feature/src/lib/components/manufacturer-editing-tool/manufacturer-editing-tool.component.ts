import { Component, OnInit } from '@angular/core';
import {
  ManufacturerEditingToolModel,
  CountryListModel,
  ParentManufacturerModel,
} from '@hcworkspace/construction-content-portal/content-tools/model';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import manufacturerEditingToolMockData from '../../assets/json/manufacturer-editing-tool.json';
import countriesList from '../../assets/json/countries-list.json';
import parentManufacturerList from '../../assets/json/parent-manufacturer-list.json';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { custom } from 'devextreme/ui/dialog';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-manufacturer-editing-tool',
  templateUrl: './manufacturer-editing-tool.component.html',
  styleUrls: ['./manufacturer-editing-tool.component.scss'],
})
export class ManufacturerEditingToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  dataSource: DataSource;
  currentManufacturer: ManufacturerEditingToolModel;
  isEditMode: boolean = false;
  countriesList: CountryListModel[] = countriesList;
  parentManufacturer: ParentManufacturerModel[] = parentManufacturerList;
  public dialogFns: DialogFnsType = { alert, custom };

  constructor(private translocoService: TranslocoService) {}

  ngOnInit(): void {
    this.initialiseDataToComponent();
  }

  initialiseDataToComponent(): void {
    const data: ManufacturerEditingToolModel[] = manufacturerEditingToolMockData;
    this.dataSource = new DataSource({
      store: new ArrayStore({
        data,
        key: 'id',
      }),
      searchExpr: ['manufacturerName'],
    });
    this.currentManufacturer = data[0];
  }

  listSelectionChanged(e): void {
    this.currentManufacturer = e.addedItems[0];
    this.isEditMode = false;
  }

  addManufacturer(): void {
    this.isEditMode = true;
    this.currentManufacturer = {
      id: '',
      manufacturerName: '',
      url: '',
      uccs: '',
      parentManufacturer: '',
      address: '',
      city: '',
      stateName: '',
      country: '',
      postalCode: '',
    };
  }

  activeEditMode(): void {
    this.isEditMode = true;
  }

  saveManufacturerValues(): void {
    this.isEditMode = false;
  }

  cancelManufacturerValues(): void {
    this.isEditMode = false;
  }

  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`contentTools.confirmation`),
        messageHtml: this.translocoService.translate(`contentTools.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`contentTools.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`contentTools.yes`),
            onClick: () => {
              return true;
            },
          }
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }
}