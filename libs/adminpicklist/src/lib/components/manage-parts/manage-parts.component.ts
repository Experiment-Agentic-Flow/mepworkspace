import { PickListViewModel } from './../../models/picklist.model';
import { Component, OnInit, Input } from '@angular/core';
import { Fitting } from '@hcworkspace/persist';

@Component({
  selector: 'mep-manage-parts',
  templateUrl: './manage-parts.component.html',
  styleUrls: ['./manage-parts.component.scss']
})
export class ManagePartsComponent implements OnInit {


 @Input() selectedPicklist: PickListViewModel;
 fittings: Fitting[];
  constructor() { }

  ngOnInit() {
    //const myselectedPicklist = this.selectedPicklist;
    this.fittings = new Array<Fitting>();
    this.selectedPicklist.parts.forEach(element => {
      this.fittings.push(element.fittingMetaData);
    });
  }

}
