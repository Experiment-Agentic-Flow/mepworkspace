import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { Fitting, FittingDetail, ItemService, PickListViewModel, Part, SystemViewModel } from '@hcworkspace/persist';


@Component({
  selector: 'mep-adminpicklist',
  templateUrl: './adminpicklist.component.html',
  styleUrls: ['./adminpicklist.component.scss']
})
export class AdminpicklistComponent implements OnInit {
  createNewSystemPopupVisible: boolean;
  systems: SystemViewModel[];
  picklistPartVisible: boolean;

  constructor(private route: ActivatedRoute, private picklistService: ItemService) { }

  ngOnInit() {
    const systemsData: SystemViewModel[] = this.route.snapshot.data['systems'];
    this.systems = systemsData;
  }
  onpicklistPartShown(e) {
    this.picklistPartVisible = true;
  }

  showNewSystem(e) {
    this.createNewSystemPopupVisible = true;
  }

  onSystemCreated(newSystem: SystemViewModel) {
    this.systems.push(newSystem);
  }

  onSaveSystems(e) {
    this.picklistService.saveSeedSystems(this.systems).subscribe(data => {
      this.systems = data;
    });
  }

  onCreateNewSystemVisible(e) {
    this.createNewSystemPopupVisible = true;
  }

  onSaveSystemWithPicklist(e) {
    //devnote: we aren't saving a single system;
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

}
