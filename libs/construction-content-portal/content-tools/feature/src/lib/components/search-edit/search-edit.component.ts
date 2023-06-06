import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { SearchEditTabs } from '@hcworkspace/construction-content-portal/content-tools/model';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { custom } from 'devextreme/ui/dialog';
import editComponentData from '../../assets/json/edit-component.json';
import { ContentToolsFacade } from '@hcworkspace/construction-content-portal/content-tools/data-access';
import { EditComponentDetailsModel } from '@hcworkspace/construction-content-portal/content-tools/model';

@Component({
  selector: 'mep-search-edit',
  templateUrl: './search-edit.component.html',
  styleUrls: ['./search-edit.component.scss'],
})
export class SearchEditComponent implements OnInit {
  readonly translationBaseSelector = 'contentTools';
  public isEditMode: boolean = false;
  public tabs: any[];
  public activeTab = SearchEditTabs.Dimensions;
  private currentSearchEdit = {};
  public dialogFns: DialogFnsType = { alert, custom };
  public editProductName: string = '';
  public activeFormData = {};
  
  constructor(private translocoService: TranslocoService, private contentToolsFacade: ContentToolsFacade) {}

  ngOnInit(): void {
    this.loadTabs();
    this.loadFormData();
  }

  public loadFormData(): void {
    this.contentToolsFacade.isRowClicked$.subscribe((res) => {
      this.editProductName = res.productName;
    });
    this.currentSearchEdit = JSON.parse(JSON.stringify(editComponentData));
    this.activeFormData = this.currentSearchEdit[this.activeTab.toLowerCase()];
  }

  public activeEditMode(): void {
    this.isEditMode = true;
  }

  public onTabChange(event) {
    this.activeTab = event.detail;
    this.activeFormData = this.currentSearchEdit[event.detail.toLowerCase()];
  }

  public closeSearchEditValues(): void {
    let editComponentDetails: EditComponentDetailsModel = {
      flag: false,
      productName: null,
    };
    this.contentToolsFacade.rowClicked(editComponentDetails);
  }

  public canDiscardChanges() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`contentTools.discardChanges`),
        messageHtml: this.translocoService.translate(`contentTools.cancelConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`contentTools.cancel`),
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`contentTools.discard`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              this.currentSearchEdit = JSON.parse(JSON.stringify(editComponentData));
              this.isEditMode = false;
              return true;
            },
          },
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }

  public canChangeRequest() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`contentTools.changeRequest`),
        messageHtml: this.translocoService.translate(`contentTools.changeConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`contentTools.cancel`),
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`contentTools.submit`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              this.isEditMode = false;
              return true;
            },
          },
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }

  private loadTabs() {
    this.tabs = [
      {
        id: SearchEditTabs.Dimensions,
        label: this.translocoService.translate(`contentTools.dimensions`),
        active: true,
      },
      {
        id: SearchEditTabs.Opening,
        label: this.translocoService.translate(`contentTools.opening`),
      },
      {
        id: SearchEditTabs.Pricing,
        label: this.translocoService.translate(`contentTools.pricing`),
      },
      {
        id: SearchEditTabs.Attribution,
        label: this.translocoService.translate(`contentTools.attribution`),
      },
      {
        id: SearchEditTabs.Specification,
        label: this.translocoService.translate(`contentTools.specification`),
      },
      {
        id: SearchEditTabs.Extension,
        label: this.translocoService.translate(`contentTools.extension`),
      },
    ];
  }
}
