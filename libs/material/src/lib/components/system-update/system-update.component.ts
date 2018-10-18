import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { Material } from '../../models/material.model';
import { Joint } from '../../models/joint.model';
import { RestSystemService } from '../../services/rest-system.service';

@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit {
  @Input() isUpdate: boolean;
  @Input() systemMaterial: SystemMaterial;
  @Output() saveChanges: EventEmitter<SystemMaterial> = new EventEmitter();

  materialList: Material[];
  jointList: Joint[];


  constructor(private restSystemService: RestSystemService) { }

  ngOnInit() {
    this.materialList = this.restSystemService.getMaterials();
    this.jointList = this.restSystemService.getJoints();

  }

  onSave(e) {
    e.event.stopPropagation();
    this.saveChanges.emit(this.systemMaterial);
  }

  onMaterialSelected(material: Material , i) {
    this.systemMaterial.materialJoint[i].materialId = material.materialId;
    this.systemMaterial.materialJoint[i].materialName = material.materialName;
   }

  onJointSelected(joint: Joint, i) {
    this.systemMaterial.materialJoint[i].jointId = joint.jointId;
    this.systemMaterial.materialJoint[i].jointName = joint.jointName;
   }

  onCancel() { }

}
