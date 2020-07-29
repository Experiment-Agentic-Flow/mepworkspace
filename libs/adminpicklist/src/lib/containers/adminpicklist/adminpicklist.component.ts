import { LogsFacade } from '@hcworkspace/logger';
import { ActivatedRoute } from '@angular/router';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { custom } from 'devextreme/ui/dialog';
import {
  PicklistService,
  SystemViewModel,
  ManufacturerViewModel,
  PickList,
  FittingDetail,
  Fitting,
  ContextSetting,
  Hardware
} from '@hcworkspace/hcui/picklist/data-access';
import { AdminPicklistService } from '../../services/adminpicklist.service';

@Component({
  selector: 'mep-adminpicklist',
  templateUrl: './adminpicklist.component.html',
  styleUrls: ['./adminpicklist.component.scss']
})
export class AdminpicklistComponent implements OnInit, OnDestroy {
  createNewSystemPopupVisible: boolean;
  systems: SystemViewModel[];
  manufacturers: ManufacturerViewModel[];
  allpicklists: PickList[];
  picklistPartVisible: boolean;
  fittingDetail$: Observable<FittingDetail>;
  selectedFitting: Fitting;
  selectedFittingDetail: FittingDetail;
  alive = true;
  selectedSystem: SystemViewModel;
  selectedSystemId: string;
  selectedPicklistId: string;
  selectedfittingEntryID: string;
  selectedbase64Image: string;
  selectedtextMatchScore: number;
  picklistNameUnique: boolean;
  partUnique = true;
  onSystemsReorderd$ = this.adminPicklistService.systemsReordered$;
  onPicklistsPublished$ = this.adminPicklistService.picklistsPublished$;
  onPicklistsRevertChanges$ = this.adminPicklistService.picklistsRevertChanges$;
  picklistsForSystem: PickList[];
  constructor(
    private route: ActivatedRoute,
    private picklistService: PicklistService,
    private adminPicklistService: AdminPicklistService,
    private logsFacade: LogsFacade
  ) {}

  ngOnInit() {
    this.systems = this.route.snapshot.data['systems'];
    this.manufacturers = this.route.snapshot.data['manufacturers'];
    this.allpicklists = this.route.snapshot.data['allpicklists'];
    //devnote: can't call this compare routine yet per not all picklists in the database
    //have an not null sytemorder>order so compare throws an error
    //when we do, this should be passed in the html: [allpicklists]="picklistsForSystem"
    //this.picklistsForSystem = this.allpicklists.sort((a, b) => this.compare(a, b));
  }

  compare(a: PickList, b: PickList) {
    this.systems.forEach(x => {
      const targetA = a.systemOrder.find(y => y.systemId === x.id);
      const targetB = b.systemOrder.find(y => y.systemId === x.id);
      if (targetA.order < targetB.order) {
        return -1;
      }
      if (targetA.order > targetB.order) {
        return 1;
      }
      return 0;
    });
    return 0;
  }
  onpicklistPartShown(e) {
    this.picklistPartVisible = true;
  }

  showNewSystem(e) {
    this.createNewSystemPopupVisible = true;
  }

  onSaveSystems(e: SystemViewModel[]) {
    this.adminPicklistService.setSystemsIsReordered(true);
    this.picklistService
      .saveSeedSystems(e)
      .pipe(takeWhile(() => this.alive))
      .subscribe(
        succ => {
          if (succ !== null) {
            this.systems = succ;
            this.adminPicklistService.setSystemsIsReordered(false);
            this.adminPicklistService.updateSystems(this.systems);
          }
        },
        err => {
          console.log(err);
        }
      );
  }

  onReorderParts(e: PickList) {
    this.adminPicklistService.setPartsIsReordered(true);
    const allPicklistIndex = this.allpicklists.findIndex(x => x.id === e.id);
    this.allpicklists[allPicklistIndex].parts = e.parts;
    this.picklistService
      .saveSeedPicklists(this.allpicklists)
      .pipe(takeWhile(() => this.alive))
      .subscribe(
        succ => {
          this.allpicklists = succ;
          this.adminPicklistService.setPartsIsReordered(false);
          this.logsFacade.saveLog('Picklist saved with Parts reordering.', 'success');
        },
        err => {
          console.log(err);
        }
      );
  }

  onReorderPicklists(e) {
    this.adminPicklistService.setPicklistsIsReordered(true);
    this.picklistService
      .saveSeedPicklists(this.allpicklists)
      .pipe(takeWhile(() => this.alive))
      .subscribe(
        succ => {
          this.allpicklists = succ;
          this.adminPicklistService.setPicklistsIsReordered(false);
          this.logsFacade.saveLog('Picklist saved with reordering.', 'success');
        },
        err => {
          console.log(err);
        }
      );
  }

  onCreateNewSystemVisible(e) {
    this.createNewSystemPopupVisible = true;
  }

  onPublishPicklists(e) {
    this.adminPicklistService.setPicklistsIsPublished(true);
    this.picklistService
      .publishPicklists(e.discriminator.region)
      .pipe(takeWhile(() => this.alive))
      .subscribe(
        data => {
          this.systems = data.systems;
          this.allpicklists = data.picklists;
          this.adminPicklistService.setPicklistsIsPublished(false);
          this.logsFacade.saveLog('Picklists published.', 'success');
        },
        err => {
          console.log(err);
        }
      );
  }

  onDiscardDirtyPicklists(e) {
    this.adminPicklistService.setPicklistsIsRevertChanges(true);
    this.picklistService
      .discardDirtyPicklists(ContextSetting.Seed, e.discriminator.region)
      .pipe(takeWhile(() => this.alive))
      .subscribe(
        data => {
          this.systems = data.systems;
          this.allpicklists = data.picklists;
          this.adminPicklistService.setPicklistsIsRevertChanges(false);
          this.adminPicklistService.updateSystems(this.systems);
          this.adminPicklistService.updateAllPicklists(this.allpicklists);
          this.logsFacade.saveLog('Dirty picklists discarded.', 'success');
        },
        err => {
          console.log(err);
        }
      );
  }

  onAddNewBDItem(e) {
    this.selectedfittingEntryID = e.fittingentryid;
    this.selectedSystemId = e.systemid;
    this.selectedPicklistId = e.picklistid;
    this.selectedbase64Image = e.base64Image;
    this.selectedtextMatchScore = e.textMatchScore;
    this.picklistService
      .getFittingDetail(this.selectedfittingEntryID)
      .pipe(takeWhile(() => this.alive))
      .subscribe(fittingDetail => {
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
      imageBase64: this.selectedbase64Image
    };

    const targetPart: Hardware = {
      id: null,
      fittingMetaData: fittingMeta,
      fittingDetail: fittingDetail,
      createdDate: null
    };

    //find the single picklist that we want to add the part to
    const picklistToAddPart = this.allpicklists.find(x => x.id === this.selectedPicklistId);
    picklistToAddPart.parts.push(targetPart);

    //assign the picklist its parts with the new part we just added
    this.allpicklists.forEach(apl => {
      if (apl.id === this.selectedPicklistId) {
        apl = picklistToAddPart;
      }
    });

    this.onSaveSystemWithPicklist(picklistToAddPart);
  }

  //devnote: turns out we can likely get rid of this all the way
  //from it's origin, keeping for now in case we want a toast message
  //like: Picklist [picklist name] selected
  onSelectedPicklistEmit(e: PickList) {
    //devnote: have to tell manange parts what picklist was selected so
    //parts are added to the correct picklist
    //so update the behavior subject to the selected picklist
    this.adminPicklistService.updatePicklist(e);
  }

  onDeleteSystemSelected(e: SystemViewModel) {
    const result = custom({
      title: 'Remove System',
      message: 'Are you sure you want to remove the system: ' + e.name + '?',
      buttons: [
        {
          text: 'Cancel',
          onClick: e => {
            return false;
          }
        },
        {
          text: 'Remove',
          elementAttr: { class: 'modal-delete-button' },
          onClick: e => {
            return true;
          }
        }
      ],
      showTitle: true
    }).show();

    result.then(response => {
      if (response) {
        const deleteRecIndex = this.systems.findIndex(x => x.id === e.id);
        this.systems[deleteRecIndex] = e;
        this.onSaveSystems(this.systems);
      }
    });
  }

  onEditSingleSystem(e: SystemViewModel) {
    const editRecIndex = this.systems.findIndex(x => x.id === e.id);
    this.systems[editRecIndex] = e;
    this.onSaveSystems(this.systems);
  }

  onEditSelectedPicklist(e: PickList) {
    this.onSaveSystemWithPicklist(e);
  }

  //devnote: input parameter as passed from mangepicklist component
  //is the picklist with the system added to the picklist record's
  //system string array
  onSaveSystemWithPicklist(e) {
    if (e.id) {
      //updating existing picklist
      const targetPicklist = this.allpicklists.find(x => x.id === e.id);
      const updatedPicklistIndex = this.allpicklists.findIndex(x => x.id === targetPicklist.id);
      this.allpicklists[updatedPicklistIndex] = e; //note: will have the systemid in it if they imported a picklist per
      //devnote: importing a picklist is essentially attributing the pickllist's system collection with the imported picklist
    } //inserting picklist
    else {
      this.allpicklists.push(e);
    }

    this.adminPicklistService.setPartCurdProgress(true);
    this.picklistService
      .saveSeedPicklists(this.allpicklists)
      .pipe(takeWhile(() => this.alive))
      .subscribe(
        succ => {
          this.allpicklists = succ;
          const updatedPicklist = this.allpicklists.find(x => x.name === e.name);
          this.adminPicklistService.updatePicklist(updatedPicklist);
          this.adminPicklistService.setPartCurdProgress(false);
          this.logsFacade.saveLog('Picklist saved.', 'success');
        },
        err => {
          console.log(err);
        }
      );
  }

  //devnote: input to this method as emitted from manage parts component
  //where picklist was removed actually removes the systemid from
  //the picklist's system string array
  //so here we find the picklist that was acted upon (system id removed)
  //from allpicklists
  //and set the allpicklists[targetindex] = our input picklist
  //that has the system removed from it's picklist>system string array
  //then save the picklists to back end
  onDeleteSelectedPicklist(e: PickList) {
    const result = custom({
      title: 'Delete Picklist',
      message: 'Are you sure you want to Delete the Picklist: ' + e.name + '?',
      buttons: [
        {
          text: 'Cancel',
          onClick: e => {
            return false;
          }
        },
        {
          text: 'Remove',
          elementAttr: { class: 'modal-delete-button' },
          onClick: e => {
            return true;
          }
        }
      ],
      showTitle: true
    }).show();

    result.then(response => {
      if (response) {
        this.adminPicklistService.setPicklistIsDeleted(true);
        const picklistDeleteIndex = this.allpicklists.findIndex(y => y.id === e.id);
        this.allpicklists[picklistDeleteIndex] = e;
        this.picklistService
          .saveSeedPicklists(this.allpicklists)
          .pipe(takeWhile(() => this.alive))
          .subscribe(
            succ => {
              this.allpicklists = succ;
              //need to wake up the picklist deleted behavior subject
              this.adminPicklistService.deletePicklist(e);
              this.adminPicklistService.setPicklistIsDeleted(false);
              this.logsFacade.saveLog('Picklist removed.', 'success');
            },
            err => {
              console.log(err);
            }
          );
      }
    });
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  };

  isSystemNameValid(systemName: string, id: string): boolean {
    let isValid: boolean;
    // find any system except for (the proposed system itself when editing existing) that uses this name already
    if (this.systems) {
      //won't have any on the very first system
      const target = this.systems.find(
        p => p.name.toLowerCase().trim() === systemName.toLowerCase().trim() && p.id !== id
      );
      if (!target) {
        isValid = true;
      } else {
        isValid = false;
      }
    } else {
      isValid = true;
    }
    return isValid;
  }

  onBeforeSavingPicklist(e) {
    // find any system except for (the proposed system itself when editing existing) that uses this name already
    if (this.allpicklists.length > 0) {
      //won't have any on the very first picklist
      const target = this.allpicklists.find(
        p => p.name.toLowerCase().trim() === e.picklistName.toLowerCase().trim() && p.id !== e.id
      );

      if (!target) {
        this.picklistNameUnique = true;
      } else {
        this.picklistNameUnique = false;
      }
    } else {
      this.picklistNameUnique = true;
    }
    this.adminPicklistService.setPicklistNameIsUnique(this.picklistNameUnique);
  }

  onBeforeSavingPart(e) {
    //devnote: find any part in the catalog that is already there
    //we'll have at least one record in this.allpicklist per can't add a part unless you first
    //have a picklist

    if (this.allpicklists.length > 0) {
      const picklistToAddPart = this.allpicklists.find(x => x.id === e.selectedPicklistId);
      //if the part is already in our list then it's not unique!
      const dupIndex = picklistToAddPart.parts.findIndex(
        x => x.fittingMetaData.fittingEntryId === e.fittingEntryIdVal.toString()
      );
      if (dupIndex !== -1) {
        //means dup found
        this.partUnique = false;
      } else {
        this.partUnique = true;
      }

      this.adminPicklistService.setPartIsUnique(this.partUnique);
    }
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
