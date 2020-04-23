import { AfterViewInit, ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { NavigationElement } from 'libs/share/src/lib/models/navigation-list.model';
import { fromEvent, Observable } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
import { ActiveArea } from '../../models/active-area';
import { ItemManagerChildComponent } from '../../models/item-manager-child-component';
import { ItemManagerFacade } from './../../+state/item-manager/item-manager.facade';
import { ItemManagerObject } from './../../models/item-manager.model';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ItemManagerComponent implements OnInit, AfterViewInit {
  alive = true;
  listIdFromRoute: string = null;
  folders: ItemManagerObject[];
  itemLists: ItemManagerObject[];
  createdItemIdentifier: string;
  editedItemIdentifier: string;
  showAddNewButtonNoDropDown$: Observable<boolean>;
  showAddNewButtonWithDropDown$: Observable<boolean>;
  breadcrumbArray = [];
  navDataItems: NavigationElement[];
  activeArea: ActiveArea;
  activeComponent: ItemManagerChildComponent;
  selectedItemId$: Observable<string>;

  constructor(private itemManagerFacade: ItemManagerFacade, private translocoService: TranslocoService) {
    this.navDataItems = [
      {
        path: "/itemmanager",
        name: this.translocoService.translate('sidebar.itemLibrary'),
        area: ActiveArea.ItemLibrary,
        childElements: []
      },
      {
        path: "takeofflists",
        name: this.translocoService.translate('sidebar.takeoffLists'),
        area: ActiveArea.TakeoffLists,
        childElements: []
      }
    ];

    this.selectedItemId$ = this.itemManagerFacade.selectedItemId$;

    this.showAddNewButtonNoDropDown$ =  this.itemManagerFacade.activeArea$.pipe(
      filter(activeArea => activeArea !== null),
      map((activeArea) => activeArea === ActiveArea.TakeoffLists)
    );

    this.showAddNewButtonWithDropDown$ =  this.itemManagerFacade.activeArea$.pipe(
      filter(activeArea => activeArea !== null),
      map((activeArea) => activeArea === ActiveArea.ItemLibrary)
    );
  }

  ngOnInit() {
    this.itemManagerFacade.currentFolderInfo$
      .pipe(takeWhile(() => this.alive))
      .subscribe(ItemManagerObject => {
        this.populateBreadcrumbs(ItemManagerObject);
      });
  }

  ngAfterViewInit(): void {
    const navPane = document.querySelector('.nav-pane');
    fromEvent(navPane, 'click')
        .subscribe(event =>  {
          // @ts-ignore
          const hasClickedOnItem = event.target.className.includes('item-text item-text-card');
          if (!hasClickedOnItem) {
            this.itemManagerFacade.setSelectedItem(undefined);
          }
        });
  }

  onActivate(componentReference) {
    this.activeComponent = componentReference;
  }

  ngOnDestroy() {
    this.alive = false;
  }

  populateBreadcrumbs(ItemManagerObject: ItemManagerObject) {
    let crumbs = [];
    for (let i = ItemManagerObject.parentFolders.length - 1; i >= 0; i--) {
      crumbs.push({
        name: ItemManagerObject.parentFolders[i].name,
        path: (i == ItemManagerObject.parentFolders.length - 1) ? '/itemmanager/' : '/itemmanager/' + ItemManagerObject.parentFolders[i].id // Path to root uses base path instead of id path
      })
    }

    this.breadcrumbArray = crumbs;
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

  newFolderButtonClick() {
    this.activeComponent.addItem("folder");
  }

  newItemListButtonClick() {
    this.activeComponent.addItem("itemList");
  }

  addNewButtonClick() {
    this.activeComponent.addItem("");
  }

  activeAreaChanged(e){
    this.itemManagerFacade.setSelectedArea(e);
  }
}
