import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Material } from '../../../../../persist/src/lib/material/models/material.model';
import { Joint } from '../../../../../persist/src/lib/material/models/joint.model';

@Component({
  selector: 'mep-completesystemmaterial',
  templateUrl: './completesystemmaterial.component.html',
  styleUrls: ['./completesystemmaterial.component.scss']
})
export class CompletesystemmaterialComponent implements OnInit {
  @Input() materialsList: Material[];
  @Input() jointsList: Joint[]; 
  @Input() selectedMaterial: number;
  @Input() selectedJoint: number;
  @Input() used: boolean;

  @Output() materialSelected: EventEmitter<any> = new EventEmitter();
  @Output() jointSelected: EventEmitter<any> = new EventEmitter();
  @Output() removeMaterialJointSelected: EventEmitter<any> = new EventEmitter();
  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() {
  }

  onJointChanged(joint: Joint) {
    this.jointSelected.emit(joint);
  }

  onMaterialChanged(material: Material) {
    this.materialSelected.emit(material);
  }

  removeSystemMaterial() {
     this.removeMaterialJointSelected.emit();
  }
}
