import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import componentGroupRequestMock from '../../assets/json/classificaion-component-mock.json';
import productClassRequestMock from '../../assets/json/classificaion-product-class-mock.json';
import prductTypeRequestMock from '../../assets/json/classificaion-product-type-mock.json';

import { ApprovalStatusEnum, ClassificationTabs } from '@hcworkspace/construction-content-portal/content-enhancement-request/model';

@Component({
  selector: 'mep-classification-request',
  templateUrl: './classification-request.component.html',
  styleUrls: ['./classification-request.component.scss']
})
export class ClassificationRequestComponent implements OnInit {
  readonly translationBaseSelector = 'contentEnhancementRequest';
  public approveButtonStatus: boolean = true;
  public componentGroupRequestData = [];
  public productClassRequestData = [];
  public productTypeRequestData = [];
  public submitButtonStatus: boolean = true;
  public approvalStatusEnum = ApprovalStatusEnum;
  public dialogFns: DialogFnsType = { alert, custom };
  public tabs: any[];
  public activeTab = ClassificationTabs.ComponentGroup;
  public parentBefore: string = '';
  public parentAfter: string = '';

  constructor(private translocoService: TranslocoService) { }

  ngOnInit(): void {
    this.onClassificationRequestPopulateData();
    this.loadTabs();
  }

  public onClassificationRequestPopulateData() {
    this.componentGroupRequestData = componentGroupRequestMock;
    this.productClassRequestData = productClassRequestMock
    this.productTypeRequestData = prductTypeRequestMock;
  }

  public approvalStatus(cell): void {
    cell.data.status === ApprovalStatusEnum.Approved
      ? (cell.data.status = ApprovalStatusEnum.NotApproved)
      : (cell.data.status = ApprovalStatusEnum.Approved);
  }

  public onTabChange(event) {
    this.activeTab = event.detail;
  }

  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`contentEnhancementRequest.confirmation`),
        messageHtml: this.translocoService.translate(`contentEnhancementRequest.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`contentEnhancementRequest.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`contentEnhancementRequest.yes`),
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

  public getProductBeforeClass(data: string) {
    return (data === "") ? 'beforeDiv' : '';
  }

  public getProductAfterClass(data: string) {
    return (data === "") ? 'afterDiv' : '';
  }

  public getParentBeforeClass(data: string) {
    return (data !== "") ? 'beforeDiv' : '';
  }

  public getParentAfterClass(data: string) {
    return (data !== "") ? 'afterDiv' : '';
  }

  public getNotApprovedStatusClass(value: string) {
    return (value === this.approvalStatusEnum.NotApproved) ? 'close-icon-reject' : 'close-icon';
  }

  public getApprovedStatusClass(value: string) {
    return (value === this.approvalStatusEnum.Approved) ? 'check-icon-approve' : 'check-icon';
  }

  private loadTabs() {
    this.tabs = [
      {
        id: ClassificationTabs.ComponentGroup,
        label: this.translocoService.translate(`contentEnhancementRequest.componentGroup`),
        active: true,
      },
      {
        id: ClassificationTabs.ProductClass,
        label: this.translocoService.translate(`contentEnhancementRequest.productClass`),
      },
      {
        id: ClassificationTabs.ProductType,
        label: this.translocoService.translate(`contentEnhancementRequest.productType`),
      }
    ];
  }
}
