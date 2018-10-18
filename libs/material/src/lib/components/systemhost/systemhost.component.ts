import { MaterialList } from './../../models/materiallist.model';
import { MaterialJoint } from './../../models/materialjoint.model';
import { Joint } from './../../models/joint.model';
import { Material } from './../../models/material.model';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';
import { Subscription } from 'rxjs';
import { OnDestroy } from '@angular/core';
import { MaterialList } from '../../models/materialList.model';
import { JointList } from '../../models/jointList.model';

@Component({
  selector: 'mep-systemhost',
  templateUrl: './systemhost.component.html',
  styleUrls: ['./systemhost.component.scss']
})
export class SystemhostComponent implements OnInit, OnDestroy {

  systemSelected = false;
  selectedId: number;
  selectedName: string;
  selectedColor: string;

  // @Input() isEdit: boolean;
  // @Input() systemMaterial: SystemMaterial;
  // @Input() displayEditModeBanner: boolean;

  @Output() cancelSystemEdit: EventEmitter<any> = new EventEmitter();
  @Output()  saveSystemMaterial: EventEmitter<SystemMaterial> = new EventEmitter();
  
  materialList: Material[];
  jointList: Joint[];

  materialList: MaterialList[];
  jointList: JointList[];

  materialsJoints: Array<MaterialJoint>;

  //newSystemAddVisible: boolean;
  // systemMaterialList: Array<SystemMaterial>;
  // public isEdit = true;

  systems: System[];
  getMaterialsSubscription: Subscription;
  getJointsSubscription: Subscription;
  getSystemsMaterialsSubscription: Subscription;

  constructor(private restSystemService: RestSystemService) {
   
  }

  ngOnInit() {
    //this.materialList = this.restSystemService.getMaterials();
    //this.jointList = this.restSystemService.getJoints();
    this.getMaterialsSubscription = this.restSystemService.getMaterials().subscribe(materialReturned => {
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


    this.getJointsSubscription = this.restSystemService.getJoints().subscribe(jointReturned => {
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

  onCancel() {
    this.cancelSystemEdit.emit(null);
  }

  onSave() {
    const sysMatForSave: SystemMaterial = new SystemMaterial();
    sysMatForSave.systemId = this.selectedId;
    sysMatForSave.systemName = this.selectedName;
    sysMatForSave.systemColor = this.selectedColor;
    sysMatForSave.materialJointView = this.materialsJoints;
    this.saveSystemMaterial.emit(sysMatForSave);
  }

  onSystemSelected(event) {
    this.systemSelected = true;
    this.selectedId = (event as System).id;
    this.selectedColor = (event as System).color;
    this.selectedName = (event as System).name;
    this.materialsJoints = new Array<MaterialJoint>();

    this.getSystemsMaterialsSubscription = this.restSystemService.getSystemMaterials().subscribe(systemMaterialReturned => {
      if (systemMaterialReturned) {
        this.systems = new Array<System>();
        systemMaterialReturned.forEach(returnedSystem => {
          if (returnedSystem.systemId === this.selectedId) {
            returnedSystem.materialJointView.forEach(mj => {
              const mj1: MaterialJoint = new MaterialJoint();
              mj1.materialId = mj.materialId;
              //mj1.materialName = mj.materialName;
              mj1.jointId = mj.jointId;
              //mj1.jointName = mj.jointName;
              this.materialsJoints.push(mj1);
            })
          }
        });
      }
    });







    // const mj1: MaterialJoint = new MaterialJoint();
    // mj1.jointId = 1;
    // mj1.materialId = 1;
    // this.materialsJoints.push(mj1);

    // const mj2: MaterialJoint = new MaterialJoint();
    // mj2.jointId = 2;
    // mj2.materialId = 2;
    // this.materialsJoints.push(mj2);
  }

  onMaterialSelected(material: MaterialList, index) {
    this.materialsJoints[index].materialId = material.materialId;
    this.materialsJoints[index].materialName = material.materialName;
  }

  onJointSelected(joint: JointList, index) {
    this.materialsJoints[index].jointId = joint.jointId;
    this.materialsJoints[index].jointName = joint.jointName;
  }

  addMaterial() {

  }

  removeSystemMaterial() {

  }

  editSystemMaterial() {

  }

  ngOnDestroy() {

    if (this.getMaterialsSubscription) {
      this.getMaterialsSubscription.unsubscribe();
    }
    if (this.getJointsSubscription) {
      this.getJointsSubscription.unsubscribe();
    }
    if (this.getSystemsMaterialsSubscription) {
      this.getSystemsMaterialsSubscription.unsubscribe();
    }
  }
  // seedNewSystemMaterial() {
  //  // this.newSystemAddVisible=true;
  //   const newSystemMaterial: SystemMaterial = {
  //     color: '',
  //     selectedSystemId: -1,
  //     materialJoint: [{ materialId: -1, materialName: '', jointId: -1, jointName: '' },
  //     { materialId: -1, materialName: '', jointId: -1, jointName: '' }]
  //   };

  //   // const sysMat: SystemMaterial = { selectedSystem: null, color: null, materialJoint: newSystemMaterial.materialJoint };
  //   // this.systemMaterialList.push(sysMat);
  // }
}
