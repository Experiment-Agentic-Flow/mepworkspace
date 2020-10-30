import { Component, OnInit, AfterViewInit, EventEmitter, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { AreaType } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { ActivatedRoute } from '@angular/router';
import { ActiveArea } from '@hcworkspace/hcui/item-manager/data-access';
import { takeWhile, distinctUntilChanged } from 'rxjs/operators';
import { DxDataGridComponent } from "devextreme-angular";
import { MepFeatureApi } from '@hcworkspace/mepfeature';
import { Origin, ItemManagerObject } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable } from 'rxjs';
import { MockItemData } from '../item-list/mock-data';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { DiscriminatorIndustry, Discriminator } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-item-manager-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})

export class ItemManagerListComponent implements OnInit, OnDestroy, AfterViewInit, ItemManagerChildComponent {
  @ViewChild('itemListGrid') itemListGrid: DxDataGridComponent;
  itemSelected: EventEmitter<any> = new EventEmitter();
  data = MockItemData;

  visibleColumns = [
    {name:"itemName", template:"defaultCell"},
    {name:"detailedMaterial", template:"defaultCell"},
    {name:"itemType", template:"defaultCell"},
    {name:"jointType", template:"dropdownCell", source: [{id:0, name:"No Data"}, {id:1, name:"Soldered"}]},
    {name:"size", template:"dropdownCell", source: [{id:0, name:"No Size"}, {id:2, name:"2"}]},
    {name:"manufacturer", template:"defaultCell"},
    {name:"price", template:"precisionTwoCell"},
    {name:"multiplier", template:"precisionThreeCell"},
    {name:"netPrice", template:"precisionTwoCell"},
    {name:"trimbleLabor", template:"precisionThreeCell"},
    {name:"customLabor", template:"precisionThreeCell"},
    {name:"countLength", template:"dropdownCell", source: [{id:0, name:"Count"}, {id:1, name:"Length"}]},
  ];

  alive = true;
  _partList = [];
  collectionView: null;
  industry: string;
  region: string;
  _filter: string;
  listId: string;
  activeArea: ActiveArea;
  currentFolderInfo$: Observable<ItemManagerObject>;
  isMaterialVisible: boolean = true;
  isItemTypeVisible: boolean = true;
  isSizeVisible: boolean = true;
  locale: string;
  isGridRendered: boolean = false;

  createCustomItemModalState$: Observable<boolean>;

  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private route: ActivatedRoute,
    private appSettingsFacade: ApplicationSettingsFacade
  ) {

    appSettingsFacade.companySettings$.pipe(takeWhile(()=>this.alive)).subscribe((companySettings) => {
      this.industry = companySettings.industry;
      this.region = companySettings.region;
      this.isMaterialVisible = ( this.region === Discriminator.US || this.region === Discriminator.CA ) && this.industry === DiscriminatorIndustry.Mechanical;
      this.isItemTypeVisible = ( this.region === Discriminator.US || this.region === Discriminator.CA );
      this.isSizeVisible = this.region !== Discriminator.CH;
    });

    let id = this.route.snapshot.paramMap.get('listId');
    this.activeArea = {id: id, isItemList: true, type: AreaType.ItemLists}
    this.itemManagerFacade.setSelectedArea(this.activeArea);

    this.currentFolderInfo$ = this.itemManagerFacade.currentFolderInfo$.pipe(takeWhile( () => this.alive),
      distinctUntilChanged((previous, current) => {
        return previous.parentFolders === current.parentFolders &&
          previous.childFolders === current.childFolders &&
          previous.isItemList === current.isItemList &&
          previous.name === current.name
      })
    );

    this.createCustomItemModalState$ = this.itemManagerFacade.createCustomItemModalState$;
  }

  ngOnInit() {
    this.currentFolderInfo$.subscribe((folderInfo) => {
      this.populateNavItems(folderInfo);
    });
    
  }

  ngAfterViewInit(): void {
    this.itemManagerFacade.loadItemList(this.activeArea.id, Origin.ItemManager, this.region);
  }

  updateRowSelection(e) {
    if ( e.rowIndex === undefined)
      return;
      
    if ( e.columnIndex === 0) {
      const grid = this.itemListGrid.instance;
      if ( grid.isRowSelected(e.data)) {
        // bug in dxgrid deselect() when selection mode is single, setTimeout is one way around
        // https://supportcenter.devexpress.com/ticket/details/t367007/dxdatagrid-how-to-deselect-row-in-single-selection-mode
        setTimeout(() => {
          grid.deselectRows(e.data);
          this.itemManagerFacade.setSelectedItem(undefined);
        });
      }
      else {
        grid.selectRowsByIndexes([e.rowIndex]);
        const selectedId = grid.getSelectedRowsData()[0]?.id;
        this.itemManagerFacade.setSelectedItem(selectedId);
      }
    }
  }

  onGridReady(e) {
    if ( !this.isGridRendered ) {
      this.isGridRendered = true;
    }
  }

  onCellPrepared(e) {
    if(e && e.cellElement && e.column && e.data) {
      e.cellElement.id = `${e.column.dataField}-${e.data.id}`;
    }
  }

  populateNavItems(breadCrumbData: ItemManagerObject) {
    let crumbs = [];
    this.itemManagerFacade.setHeader(breadCrumbData.isItemList ? breadCrumbData.name : "");
    for (let i = breadCrumbData.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: breadCrumbData.parentFolders[i].name,
        path:
          i == breadCrumbData.parentFolders.length - 1
            ? '/mycontent/'
            : '/mycontent/' + breadCrumbData.parentFolders[i].id // Path to root uses base path instead of id path
      });
    }

    let child = breadCrumbData.childFolders.find(x => x.id === this.activeArea.id);
    if (child) {
      crumbs.push({ name: child.name, path: '' });
    }

    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  addItem() {
    throw new Error("Method not implemented.");
  }

  editItem() {
    throw new Error("Method not implemented.");
  }

  deleteItem() {
    throw new Error("Method not implemented.");
  }

  clearSelectedItem() {
    throw new Error("Method not implemented.");
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
