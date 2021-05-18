import { Router } from '@angular/router';
import { ItemManagerObject, BreadCrumb, AreaType, NavigationElement } from '@hcworkspace/hcui/item-manager/data-access';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { Component, OnInit, HostListener } from '@angular/core';
import { takeWhile, map, delay,  filter } from 'rxjs/operators';
import { TranslocoService, getBrowserCultureLang } from '@ngneat/transloco';
import { ItemManagerChildComponent } from '@hcworkspace/hcui/item-manager/data-access';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {
  alive = true;
  listIdFromRoute: string = null;
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  showCreateListButton$: Observable<boolean>;
  showAddNewButtonWithDropDown$: Observable<boolean>;
  showNavSidebar$: Observable<boolean>;
  breadcrumbArray = [];
  navDataItems: NavigationElement[];
  activeArea: AreaType;
  activeComponent: ItemManagerChildComponent;
  selectedItemId$: Observable<string>;
  disableToolbarItem$: Observable<boolean>;
  header$: Observable<string>;
  breadCrumbs$: Observable<BreadCrumb[]>;
  itemFilters: string[] = [];
  header : string;
  sidePanelOpen = false;
  browserLang: string;
  toolbarItems: any[]; 
  private activeArea$: Observable<{ id: string, isItemList: boolean, type: AreaType }>;


  constructor(private itemManagerFacade: ItemManagerFacade,
              private licenseFacade: LicenseFacade,
              private translocoService: TranslocoService,
              private router: Router) {
    // The use of the the transloco structural directive results in the change detection cycle starting before any of it's child components are constructed.
    // The reason looks to be transloco delaying the initilization process until the translations are loaded. It then kicks of the change detection cycle itself.
    // This differs from the default angular initalization process where all child components are constructed before the change detection cycle is kicked off.
    //
    // The delay added below works around this by allowing the cycle to have completed before propgating additional updates.
    // To avoid having to do this we would need to move the setting of the active area out of the child constructor and base it on the route instead so it feeds in from the top level.
    this.activeArea$ = this.itemManagerFacade.activeArea$.pipe(
      filter(activeArea => !!activeArea),
      delay(5)
    );
    this.showCreateListButton$ = this.activeArea$.pipe(
      map((activeArea) => activeArea.type === AreaType.TakeoffLists),
    );
    this.showAddNewButtonWithDropDown$ = this.activeArea$.pipe(
      map((activeArea) => activeArea.type === AreaType.ItemLibrary));
    this.showNavSidebar$ = this.activeArea$.pipe(
      map((activeArea) => activeArea.type !== AreaType.ItemLists));

    this.selectedItemId$ = itemManagerFacade.selectedItemId$;
    this.breadCrumbs$ = itemManagerFacade.breadCrumbs$.pipe(
      filter(breadcrumbs => !!breadcrumbs),
      delay(5)
    );

    this.disableToolbarItem$ = this.selectedItemId$.pipe(
      takeWhile(() => this.alive),
      map((selectedItem) => {
        return !selectedItem;
    }));
    
    this.header$ = itemManagerFacade.header$;
    this.itemManagerFacade.createCustomItemModalState$.pipe(takeWhile(() => this.alive)).subscribe(state =>this.sidePanelOpen = state);

  }

  isItemListUrl = () => this.router.url.includes('/mycontent/lists/') || false;

  ngOnInit() {
    this.licenseFacade.featureTakeoffListMgmt$.pipe(takeWhile(()=>this.alive)).subscribe(flag => {
      this.navDataItems = [{
        path: '/mycontent',
        name: this.translocoService.translate('sidebar.itemLibrary'),
        area: AreaType.ItemLibrary,
        childElements: [],
        identifier: "item-library"
      }];
      if (flag) {
        this.navDataItems.push({
          path: 'takeofflists',
          name: this.translocoService.translate('sidebar.takeoffLists'),
          area: AreaType.TakeoffLists,
          childElements: []
        });
      }
    });

    this.header$.pipe(takeWhile(() => this.alive)).subscribe(header => this.header = header);
    this.browserLang = getBrowserCultureLang();
    this.configureToolbarItems();
  }

  ngAfterViewInit(): void {
  }

  configureToolbarItems(){
    this.toolbarItems = [
      {
        location: "after", 
        template: "deleteAction",        
        disableItem$: this.disableToolbarItem$,
        tooltipText: this.translocoService.translate('toolbarTemplates.deleteItemTooltip')
      },
      {
        location: "after", 
        template: "editAction",
        disableItem$: this.disableToolbarItem$,
        tooltipText: this.translocoService.translate('toolbarTemplates.editItemTooltip')
      },
      {
        location: "after", 
        template: "createAction",
        text: this.translocoService.translate('itemManager.createList')        
      }
    ];
  }

  onActionItemClicked(action: string){
    switch(action){
      case "create":{
        this.addNewClicked();
        break;
      }
      case "edit":{
        //add edit method
        break;
      }
      case "delete":{
        //add delete method
        break;
      }
      default: { 
        break; 
      } 
    }
  }

  onActivate(componentReference) {
    this.activeComponent = componentReference;
  }

  ngOnDestroy() {
    this.alive = false;
  }

  editButtonClick() {
    this.activeComponent.editItem();
  }

  addNewClicked(addOption?: string) {
    this.activeComponent.addItem(addOption);
  }

  deleteButtonClick() {
    this.activeComponent.deleteItem();
  }

  createCustomItem() {
    if (!this.sidePanelOpen) {
      this.itemManagerFacade.openCreateCustomItemModal();
    } else {
      this.itemManagerFacade.closeCreateCustomItemModal();
    }
  }

  @HostListener('document:mousedown', ["$event.target.attributes.getNamedItem('data-dismiss')"])
  mousedown(event) {
    if(event && event.value === 'selected') {
      this.itemManagerFacade.setSelectedItem(undefined);
      this.activeComponent.clearSelectedItem();
    }
  }
}
