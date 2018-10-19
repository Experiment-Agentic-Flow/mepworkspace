import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { MaterialList } from '../../models/materiallist.model';
import { JointList } from '../../models/jointList.model';

@Component({
  selector: 'mep-completesystemmaterial',
  templateUrl: './completesystemmaterial.component.html',
  styleUrls: ['./completesystemmaterial.component.scss']
})
export class CompletesystemmaterialComponent implements OnInit {
  @Input() materialsList: MaterialList[];
  @Input() jointsList: JointList[]; 
  @Input() selectedMaterial: number;
  @Input() selectedJoint: number;

  @Output() materialSelected: EventEmitter<any> = new EventEmitter();
  @Output() joinSelected: EventEmitter<any> = new EventEmitter();

  constructor() {
    this.selectedMaterial = -1;
    this.selectedJoint = -1;
   }

  ngOnInit() {
  }

  onJointChanged(joint: JointList) {
    if (joint !== undefined) {
      this.joinSelected.emit(joint);
    }
  }

  onMaterialChanged(material: MaterialList) {
    this.materialSelected.emit(material);
  }

  removeSystemMaterial() {
  }
}
