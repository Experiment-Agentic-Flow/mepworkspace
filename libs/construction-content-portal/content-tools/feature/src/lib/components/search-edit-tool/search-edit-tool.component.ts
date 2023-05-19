import { Component, OnInit } from '@angular/core';
import {
  ManufacturerEditingToolModel,
  CountryModel,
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
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { EditComponentAdapterFactory } from '@hcworkspace/construction-content-portal/content-tools/data-access';
import { EditComponentSearchConfigFactory } from '../../search-config/edit-component-search-config.factory';

@Component({
  selector: 'mep-search-edit-tool',
  templateUrl: './search-edit-tool.component.html',
  styleUrls: ['./search-edit-tool.component.scss'],
})

export class SearchEditToolComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  dataSource: DataSource;
  currentManufacturer: ManufacturerEditingToolModel;
  isEditMode: boolean = false;
  countriesList: CountryModel[] = countriesList;
  parentManufacturer: ParentManufacturerModel[] = parentManufacturerList;
  manufacturerData: ManufacturerEditingToolModel[] = manufacturerEditingToolMockData;
  public dialogFns: DialogFnsType = { alert, custom };
  contentSearchOptions = new ContentSearchOptions();

  constructor(private translocoService: TranslocoService, private searchConfigFactory:  EditComponentSearchConfigFactory) {}

  ngOnInit(): void {
    this.contentSearchOptions.actions.addSearchItem.isVisible = false;
    this.contentSearchOptions.searchResults.enableMultiSelect = false;
    this.contentSearchOptions.search.hideProviderDropdown = true;
    this.searchConfigFactory.getSearchConfig().subscribe((searchConfig) => {
      this.contentSearchOptions.providers = [searchConfig];
    })
    this.initialiseDataToComponent();
  }

  initialiseDataToComponent(): void {
    const data = this.manufacturerData;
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
    this.currentManufacturer = JSON.parse(JSON.stringify(e.addedItems[0]));
    this.isEditMode = false;
  }

  addManufacturer(): void {
    this.isEditMode = true;
    let obj = {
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
    this.currentManufacturer = JSON.parse(JSON.stringify(obj));
  }

  activeEditMode(): void {
    this.isEditMode = true;
  }

  saveManufacturerValues(): void {
    this.isEditMode = false;
  }

  cancelManufacturerValues(): void {
    this.isEditMode = false;
    if (!this.currentManufacturer.id) {
      this.currentManufacturer = JSON.parse(JSON.stringify(this.manufacturerData[0]));
    }
  }

  isValidForm(): boolean {
    return !(
      this.currentManufacturer.manufacturerName &&
      this.currentManufacturer.url &&
      this.currentManufacturer.parentManufacturer
    );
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
