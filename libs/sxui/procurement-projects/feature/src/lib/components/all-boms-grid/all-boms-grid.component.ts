import { Component, OnInit, ViewChild } from "@angular/core";
import { AllBomsGridConfig } from "./configuration/all-boms-grid-config";
import { AllBomsGridColumnDefinition } from "./configuration/all-boms-grid-column-definition";
import { MEPGridComponent, MEPGridOptions, createScrollOptions, createSelectionOptions } from "@hcworkspace/shared/user-interface/mep-grid";
import { SxuiProjectsFacade } from "@hcworkspace/sxui/procurement-projects/data-access";
import { filter, take } from "rxjs";
import { TranslocoService } from "@ngneat/transloco";
import { BomModel } from "@hcworkspace/sxui/procurement-projects/model";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";

@Component({
  selector: 'all-boms-grid',
  templateUrl: './all-boms-grid.component.html',
  styleUrls: ['./all-boms-grid.component.scss'],
  providers: [AllBomsGridConfig, AllBomsGridColumnDefinition]
})
export class AllBomsGridComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  selectedBomsCount: number;
  isBusy = false;

  constructor(
    private gridConfig: AllBomsGridConfig, 
    private projectsFacade: SxuiProjectsFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService) { }

  ngOnInit(): void {
    this.setupGridOptions();
    this.setupDataSource();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.filterRow.visible = true;
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });

    //event handler
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
  }

  setupDataSource(): void {
    this.isBusy = true;

    this.loadAllBoms().then((boms) => {
      this.isBusy = false;
      
      if(boms.length === 0) {
        this.gridOptions.noDataText = this.translocoService.translateObject('procurementProjects.projectDetails.bomListGrid.noData');
      } else {
        this.projectsFacade.selectedBom$.pipe(take(1)).subscribe((selectedBom) => {
          boms = boms.filter((bom) => bom.id !== selectedBom.id);
        });
        
        this.gridOptions.dataSource = boms;
      }
    });
  }

  async loadAllBoms() {
    let boms: BomModel[];
    this.projectsFacade.refreshBoms();

    const response = await this.loadBomsPerPage();
    boms = [...response.boms];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadBomsPerPage(index);
      boms = boms.concat(nextPageResponse.boms);
    }

    return boms;
  }

  async loadBomsPerPage(pageNumber = 1): Promise<{ boms: BomModel[], totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadBoms('', pageNumber, 100);

      this.projectsFacade.isLoadBomsFailure$.pipe(take(1)).subscribe((_) => {
        this.toastService.error(this.translocoService.translateObject('procurementProjects.loadBomsFailure'));
        resolve({ boms: [], totalPages: 0 });
      });

      this.projectsFacade.boms$.pipe(filter((response) => response !== undefined)).subscribe((response) => {
        resolve({ boms: response.items, totalPages: response.totalPages });
      });
    });
  }

  onSelectionChanged = (event) => {
    this.projectsFacade.selectedBoms(event?.selectedRowsData || [])
  };
}