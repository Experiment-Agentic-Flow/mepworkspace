
import { ActivatedRoute } from '@angular/router';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Fitting, FittingDetail, ItemService, PickListViewModel, Part, SystemViewModel, ManufacturerViewModel } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { flatMap, takeWhile } from 'rxjs/operators';
import { itemRoutes } from '@hcworkspace/item';



@Component({
  selector: 'mep-adminpicklist',
  templateUrl: './adminpicklist.component.html',
  styleUrls: ['./adminpicklist.component.scss']
})
export class AdminpicklistComponent implements OnInit, OnDestroy {

  createNewSystemPopupVisible: boolean;
  systems: SystemViewModel[];
  manufacturers: ManufacturerViewModel[];
  allpicklists: PickListViewModel[];
  picklistPartVisible: boolean;
  fittingDetail$: Observable<FittingDetail>;
  selectedFitting: Fitting;
  selectedFittingDetail: FittingDetail;
  alive = true;
  selectedSystem: SystemViewModel;
  selectedSystemId: string;
  selectedPicklistId: string;
  selectedfittingEntryID: string;
  constructor(private route: ActivatedRoute, private picklistService: ItemService) {
  }

  ngOnInit() {
    const systemsData: SystemViewModel[] = this.route.snapshot.data['systems'];
    this.systems = systemsData;

    const manufacturersData: ManufacturerViewModel[] = this.route.snapshot.data['manufacturers'];
    this.manufacturers = manufacturersData;

    const picklistsData: PickListViewModel[] = this.route.snapshot.data['allpicklists'];
    this.allpicklists = picklistsData;
  }

  onpicklistPartShown(e) {
    this.picklistPartVisible = true;
  }

  showNewSystem(e) {
    this.createNewSystemPopupVisible = true;
  }

  onSaveSystems(systems: SystemViewModel[]) {
    this.picklistService.saveSeedSystems(this.systems).subscribe(succ => {
      this.systems = succ;
    },
      err => {
        console.log(err);
      });
  }

  onCreateNewSystemVisible(e) {
    this.createNewSystemPopupVisible = true;
  }

  onSaveSystemWithPicklist(e) {
    //devnote: we aren't saving a single system back at mongo at least;
    //rather the system collection is saved, 
    //so update the system in the existing collection
    //and save the systems collection
    const picklistToSave = e.pickLists;
    this.systems.forEach(rec => {
      if (rec.id === e.id) {
        rec.pickLists = picklistToSave;
      }
    });

    this.onSaveSystems(this.systems);
    //consider a toast success message, picklist saved
  }

  onAddNewBDItem(e) {
    this.selectedfittingEntryID = e.fittingentryid;
    this.selectedSystemId = e.systemid;
    this.selectedPicklistId = e.picklistid;


    this.picklistService.getFittingDetail(this.selectedfittingEntryID).pipe(takeWhile(() => this.alive)).subscribe(fittingDetail => {

      if (fittingDetail) {
        this.onAddItemToCatalog(fittingDetail);
      }
    });
  }



  onAddItemToCatalog(fittingDetail) {

    const fittingMeta: Fitting = {
      fittingEntryId: this.selectedfittingEntryID,
      fittingIDNumber: '',
      longDescription: fittingDetail.longDescription,
      imageBase64: null
    }



    const targetPart: Part = {
      fittingMetaData: fittingMeta,
      fittingDetail: fittingDetail
    }

    //snag the correct system and the correct picklist in that system
    //to save the part to
    //TODO: Check for duplicates and throw a toast and return when dup found


    //i.e. from itemRoutes.Component
    // this.partDuplicateIndex = targetTab.parts.findIndex(x => x.fittingMetaData.fittingEntryId === targetPart.fittingMetaData.fittingEntryId);
    // if (this.partDuplicateIndex !== -1) {
    //   this.toastService.warning("Item already exists in catalog.")
    //   return;
    //}
    this.systems.forEach(rec => {
      if (rec.id === this.selectedSystemId) {
        this.selectedSystem = rec;
        const selectedPicklistRec = rec.pickLists.find(y => y.id === this.selectedPicklistId);
        selectedPicklistRec.parts.push(targetPart);
      }
    });

    this.onSaveSystems(this.systems);
    this.picklistService.systemSentToUpdate(this.selectedSystem);


  }

  ngOnDestroy() {
    this.alive = false;
  }

}
