import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { Material } from '../../models/material.model';
import { Joint } from '../../models/joint.model';
import { RestSystemService } from '../../services/rest-system.service';
import { MaterialList } from '../../models/materiallist.model';
import { JointList } from '../../models/jointList.model';

@Component({
  selector: 'mep-system-update',
  templateUrl: './system-update.component.html',
  styleUrls: ['./system-update.component.scss']
})
export class SystemUpdateComponent implements OnInit {
  @Input() isUpdate: boolean;
  @Input() systemMaterial: SystemMaterial;
  @Output() saveChanges: EventEmitter<SystemMaterial> = new EventEmitter();

  materialList: MaterialList[];
  jointList: JointList[];


  constructor(private restSystemService: RestSystemService) { }

  ngOnInit() {
    // this.materialList = this.restSystemService.getMaterials();
    // this.jointList = this.restSystemService.getJoints();

  this.restSystemService.getMaterials().subscribe(materialReturned => {
      if (materialReturned) {
        this.materialList = new Array<MaterialList>()
        materialReturned.forEach(returnedMaterial => {
          const materialVar = new MaterialList;
          materialVar.materialId = returnedMaterial.materialId;
          materialVar.materialName = returnedMaterial.materialName;
          this.materialList.push(materialVar);
        });
      }
    });


    this.restSystemService.getJoints().subscribe(jointReturned => {
      if (jointReturned) {
        this.jointList = new Array<JointList>()
        jointReturned.forEach(returnedJoint => {
          const jointVar = new JointList;
          jointVar.jointId = returnedJoint.jointId;
          jointVar.jointName = returnedJoint.jointName;
          this.jointList.push(jointVar);
        });
      }
    });

  }

  onSave(e) {
    e.event.stopPropagation();
    this.saveChanges.emit(this.systemMaterial);
  }

  onMaterialSelected(material: Material , i) {
    this.systemMaterial.materialJointView[i].materialId = material.materialId;
    this.systemMaterial.materialJointView[i].materialName = material.materialName;
   }

  onJointSelected(joint: Joint, i) {
    this.systemMaterial.materialJointView[i].jointId = joint.jointId;
    this.systemMaterial.materialJointView[i].jointName = joint.jointName;
   }

  onCancel() { }

}
