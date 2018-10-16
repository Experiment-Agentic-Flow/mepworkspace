import { Component, OnInit, Input } from '@angular/core';
import { MaterialList } from '../../models/materialList.model';
import { JointList } from '../../models/jointList.model';

@Component({
  selector: 'mep-completesystemmaterial',
  templateUrl: './completesystemmaterial.component.html',
  styleUrls: ['./completesystemmaterial.component.scss']
})
export class CompletesystemmaterialComponent implements OnInit {
  @Input() materialsList: MaterialList;
  @Input() jointsList: JointList; 
  @Input() selectedMaterial: number; 
  @Input() selectedJoint: number;
  constructor() { }

  ngOnInit() {
  }

}
