import { Component, OnInit } from '@angular/core';
import { ItemManagerFacade } from '../../+state/item-manager/item-manager.facade';
import { PartViewModel } from '../../models/item-manager.model';
import { ActivatedRoute } from '@angular/router';
import { Observable, combineLatest } from 'rxjs';
import { TakeoffList } from '../../models/takeoff-list.model';
import { takeWhile, distinctUntilChanged, take, map } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { takeoffQuery } from 'libs/persist/src/lib/+state/takeoff/takeoff.selectors';

@Component({
  selector: 'mep-takeoff-list',
  templateUrl: './takeoff-list.component.html',
  styleUrls: ['./takeoff-list.component.scss']
})
export class TakeoffListComponent implements OnInit {
  items: PartViewModel[] = [];
  breadCrumbData$: Observable<any>;
  
  constructor(
    private itemManagerFacade: ItemManagerFacade,
    private route: ActivatedRoute,
    private translocoService: TranslocoService) {

    this.items = this.getItems();
    this.onReorder = this.onReorder.bind(this);

    this.breadCrumbData$ = combineLatest(this.itemManagerFacade.takeoffLists$,this.itemManagerFacade.selectedItemId$).pipe(take((1)));

    this.breadCrumbData$.subscribe(([takeOffLists, selectedId]) => {
      //mock data to use until the takeofflist can be accessed by double clicking a takeoff list card
      const mockTakeOffListData = [
        {
          id: '1',
          name: 'PVC, DWV, SCH 40, Solvent Cement'
        },
        {
          id: '2',
          name: 'Cast Iron, DWV, Service Weight, Gasket'
        },
        {
          id: '3',
          name: 'Copper, Type L, 95/5 Solder'
        },
        {
          id: '4',
          name: 'Cast Iron, DWV, Class 100, No-Hub'
        },
        {
          id: '5',
          name: 'ABS, DWV, SCH 40, Solvent Cement'
        },
        {
          id: '6',
          name: 'Cast Iron, Black, 250#, Thread'
        },
        {
          id: '7',
          name: 'Carbon Steel, Galv, Std Wt, Groove'
        },
        {
          id: '8',
          name: 'PVC, DWV, SDR35, Gasket'
        },
        {
          id: '9',
          name: 'Copper, Type L, Press'
        },
        {
          id: '10',
          name: 'Malleable Iron, Black, 150#, Thread, Galv, Std Wt, Groove'
        }
      ]

      //to mock change breadcrumbs, change the mockselectedid bewteen 1 and 10
      const mockSelectedId = '1';
      //this.populateNavItems(takeOffLists, selectedId);
      this.populateNavItems(mockTakeOffListData,mockSelectedId);
    });
    
  }

  populateNavItems(takeOffLists: TakeoffList[], selectedId: string, ) {
    let crumbs = [];

    this.itemManagerFacade.setHeader("");
    
    crumbs.push({
      name: this.translocoService.translate("itemManager.takeoffLists"),
      path: '/itemmanager/takeofflists'            
    });

    let selectedItem = takeOffLists.find(x => x.id === selectedId);
  
    if (selectedItem) {
      crumbs.push({ name: selectedItem.name, path: '' });
    }
  
    this.itemManagerFacade.setBreadcrumbs(crumbs);
  }

  getItems(): PartViewModel[] {
    const items: PartViewModel[] = [
      {
        id: '1',
        name: 'PVC Sch40 DWV Pipe 20ft',
        material: 'Mat 1',
        itemType: 'Pipe',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Nibco',
        trimbleLabor: 0.638,
        mcaaLabor: 0.851,
        quantityType: 'lengthBased',
        context: '',
        catalog: '',
        estimateId: 'EST001',
        version: '',
        costs: []
      },
      {
        id: '2',
        name: 'BR STD Nipple x4 Thrd',
        material: 'Mat 2',
        itemType: 'Wye',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Cello',
        trimbleLabor: 0.638,
        mcaaLabor: 0.851,
        quantityType: 'countBased',
        context: '',
        catalog: '',
        estimateId: 'EST001',
        version: '',
        costs: []
      },
      {
        id: '3',
        name: 'Nipple Std Wt Galv Stl x4',
        material: 'Mat 3',
        itemType: 'Wye',
        jointType: 'Soldered',
        size: '2"',
        manufacturer: 'Nibco',
        trimbleLabor: 0.638,
        mcaaLabor: 0.851,
        quantityType: 'countBased',
        context: '',
        catalog: '',
        estimateId: 'EST001',
        version: '',
        costs: []
      }
    ];

    // for (let i = 4; i <= 60; i++) {
    //   items.push(<any>{ id: i.toString(), material: 'Mat ' + i, name: i.toString() });
    // }

    return <PartViewModel[]>items;
  }

  ngOnInit() {
  }

  onDragChange(e) {
    let visibleRows = e.component.getVisibleRows();
    let sourceNode = e.component.getNodeByKey(e.itemData.id);
    let targetNode = visibleRows[e.toIndex].node;

    while (targetNode && targetNode.data) {
      if (targetNode.data.id === sourceNode.data.id) {
        e.cancel = true;
        break;
      }
      targetNode = targetNode.parent;
    }
  }

  onReorder(e) {
    let visibleRows = e.component.getVisibleRows();
    let sourceData = e.itemData;
    let targetData = visibleRows[e.toIndex].data;

    let sourceIndex = this.items.indexOf(sourceData);
    let targetIndex = this.items.indexOf(targetData);

    this.items.splice(sourceIndex, 1);
    this.items.splice(targetIndex, 0, sourceData);
  }
}
