import { Component, OnInit, Input } from '@angular/core';
import { SystemViewModel } from '../../models/picklist.model';

@Component({
  selector: 'mep-picklist-part',
  templateUrl: './picklist-part.component.html',
  styleUrls: ['./picklist-part.component.scss']
})
export class PicklistPartComponent implements OnInit {
  @Input() systems:SystemViewModel[];
  constructor() { }

  ngOnInit() {
  }

}
