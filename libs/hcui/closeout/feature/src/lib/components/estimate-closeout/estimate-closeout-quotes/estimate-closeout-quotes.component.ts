import { Component, OnInit, TemplateRef, ViewChild, ViewContainerRef } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import { defaultCreateToolbarItem, defaultCustomButtonToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-estimate-closeout-quotes',
  templateUrl: './estimate-closeout-quotes.component.html',
  styleUrls: ['./estimate-closeout-quotes.component.scss'],
  standalone: false,
})
export class EstimateCloseoutQuotesComponent implements OnInit {
  @ViewChild('noDataTextTemplate') noDataTextTemplate: TemplateRef<any>;
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;

  constructor(
    private gridConfig: EstimateCloseoutQuotesGridConfig,
    private viewContainerRef: ViewContainerRef,
    private translocoService: TranslocoService,
  ) {
    this.gridOptions = this.gridConfig.options;
   
  }

  ngOnInit() {
    this.configureGridOptions();
    window.onresize = () => this.addNoDataText({ component: this.mepGrid.dxGrid.instance });
  }

  private configureGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'estimateGridToolbar' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteQuote',
      },
      {
        ...defaultCreateToolbarItem,
        id: 'createQuote',
        text: this.translocoService.translate('closeoutFeature.quotesGrid.addQuote'),
      },
    ];

    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
  }

  private addNoDataText(event: any) {
    const noDataSpan = event.component.element().querySelector('.dx-datagrid-nodata');

    this.viewContainerRef.clear();
    const view = this.viewContainerRef.createEmbeddedView(this.noDataTextTemplate);

    view.rootNodes.forEach((node) => {
      noDataSpan.appendChild(node);
    });
  }

}
