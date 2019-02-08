
import { ActivatedRoute } from '@angular/router';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Fitting, FittingDetail, ItemService, PickListViewModel, Hardware, SystemViewModel, ManufacturerViewModel } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';




@Component({
  selector: 'mep-adminpicklist',
  templateUrl: './adminpicklist.component.html',
  styleUrls: ['./adminpicklist.component.scss']
})
export class AdminpicklistComponent implements OnInit, OnDestroy {

  createNewSystemPopupVisible: boolean;
  systems: SystemViewModel[];
  systemspicklist: PickListViewModel[];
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

    const systempicklistsData: PickListViewModel[] = this.route.snapshot.data['systempicklists'];
    this.systemspicklist = systempicklistsData;

    const manufacturersData: ManufacturerViewModel[] = this.route.snapshot.data['manufacturers'];
    this.manufacturers = manufacturersData;

    const allpicklistsData: PickListViewModel[] = this.route.snapshot.data['allpicklists'];
    this.allpicklists = allpicklistsData;
  }

  onpicklistPartShown(e) {
    this.picklistPartVisible = true;
  }

  showNewSystem(e) {
    this.createNewSystemPopupVisible = true;
  }

  onSaveSystems(e) {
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

  /*onSaveSystemWithPicklist(e) {
    //devnote: we aren't saving a single system back at mongo at least;
    //rather the system collection is saved, 
    //so update the system in the existing collection
    //and save the systems collection
    const picklistToSave = e.pickLists;
    this.systems.forEach(rec => {
      if (rec.id === e.id) {
        //TODO: come back to this, will have to come from allpicklists
        //rec.pickLists = picklistToSave;
      }
    });

    this.onSaveSystems(this.systems);
    //consider a toast success message, picklist saved
  }*/


  onSaveSystemWithPicklist(e) {
    this.picklistService.saveSeedPicklists(e).subscribe(succ => {
      this.allpicklists = succ;
    },
      err => {
        console.log(err);
      });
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



    const targetPart: Hardware = {
      id: null,
      fittingMetaData: fittingMeta,
      fittingDetail: fittingDetail,
      createdDate: null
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
    /*this.systems.forEach(rec => {
      if (rec.id === this.selectedSystemId) {
        this.selectedSystem = rec;
        //TODO: come back to this, will have to come from allpicklists
        const selectedPicklistRec = rec.pickLists.find(y => y.id === this.selectedPicklistId);
        selectedPicklistRec.parts.push(targetPart);
      }
    });

    this.onSaveSystems(this.systems);
    this.picklistService.systemSentToUpdate(this.selectedSystem);
   */

    //find the single picklist that we want to add the part to
    const picklistToAddPart = this.allpicklists.find(x => x.id === this.selectedPicklistId);
    picklistToAddPart.parts.push(targetPart);

    //assign the picklist its parts with the new part we just added
    this.allpicklists.forEach(apl => {
      if (apl.id === this.selectedPicklistId) {
        apl = picklistToAddPart;
      }
    }
    );

    this.onSaveSystemWithPicklist(this.allpicklists);
    //TODO: this should probably change to picklistSentToUpdate behavior subject
    this.picklistService.picklistSentToUpdate(picklistToAddPart);
  }

  onDeleteSystemSelected(e) {
    const deleteSystemIndex = this.systems.findIndex(x => x.id === e);
    this.systems.splice(deleteSystemIndex, 1);
    this.onSaveSystems(this.systems)
  }

  onEditSelectedPicklist(e: PickListViewModel){
    let picklistEditRec = this.allpicklists.find(x=>x.id === e.id);
    picklistEditRec = e;

    this.allpicklists.forEach(y=>{
      if (y.id === e.id){
        y = e;
      }
    });
      this.onSaveSystemWithPicklist(this.allpicklists);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
