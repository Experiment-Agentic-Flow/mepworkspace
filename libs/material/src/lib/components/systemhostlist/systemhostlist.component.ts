import { RestSystemService } from '../../services/rest-system.service';
import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { Material } from '../../models/material.model';
import { Joint } from '../../models/joint.model';
import { DxListComponent } from 'devextreme-angular';


@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit {
  @ViewChild(DxListComponent) list: DxListComponent;

  @Input()
  systemMaterialList: SystemMaterial[];
  //materialsList: Material[];
  //jointsList: Joint[];
  //materialJoint:  [{ materialId:  -1, materialName: '',  jointId: -1, jointName: ''},
  //{ materialId:  -1, materialName: '',jointId: -1, jointName:''  } ]

  constructor(private restSystemService: RestSystemService) {
    //this.materialsList = this.restSystemService.getMaterials();
    //this.jointsList = this.restSystemService.getJoints(); 
    // this.systemMaterialList = new Array<SystemMaterial>();


    // const newSystemMaterial: SystemMaterial = {
    //   color: '',
    //   selectedSystem: -1,
    //   materialJoint: [{ materialId: -1, materialName: '', jointId: -1, jointName: '' },
    //   { materialId: -1, materialName: '', jointId: -1, jointName: '' }]
    // };

    // const sysMat: SystemMaterial = { selectedSystem: null, color: null, materialJoint: newSystemMaterial.materialJoint };
    // this.systemMaterialList.push(sysMat);

  }

  ngOnInit() {
  }

  private reorderItems (index1, index2) {
    // Places the item with index1 after the item with index2 
    this.list.instance.reorderItem(index1, index2);
  } 

  onItemSelected(e) {
    const selected: SystemMaterial = e.itemData;
    selected.update = true;
  }

  onSaveChanges(systemMaterial: SystemMaterial, i) {
    this.systemMaterialList[i].materialJointView = systemMaterial.materialJointView;
    this.systemMaterialList[i].update = false;
  }

  addSystem() {
    console.log('add a system to the list');
  }

}


// <div *dxTemplate="let item of 'item'">

//     <table>
//       <tr>
//         <td width="40px">
//           <!-- this will be replaced with <mep-colorselector></mep-colorselector>-->
//           <dx-color-box class="form-control" [value]=item.color disabled=true>
//           </dx-color-box>
//         </td>
//         <td>
//           <!-- this will be replaced with <mep-systemselector></mep-systemselector>
//         note: System selector is combination of color selector and system selection (see sprint board) 
//         -->
//           <dx-select-box [items]="systems" [value]=item.selectedSystem displayExpr='name' valueExpr='id'>
//           </dx-select-box>
//         </td>
//       </tr>
//     </table>
//     <table>
//       <tr>

//         <div *ngFor="let item2 of  item.materialJoint">
//           <td colspan="1"></td>
//           <mep-completesystemmaterial [materialsList]="materialsList" [selectedMaterial]=item2.materialId [jointsList]="jointsList"
//             [selectedJoint]=item2.jointId></mep-completesystemmaterial>

//         </div>
//         <!-- <td colspan="1">
//                 <span class="fa fa-trash" title="Delete" style="text-align: right;" (click)="removeSystemMaterial(item)"></span>
//               </td> -->
//       </tr>
//       <!-- <tr>
//               <td colspan="4"> <span class="fa fa-plus" title="Add Material" style="text-align: right;" (click)="addMaterial()"></span></td>
//             </tr> -->
//       <!-- <dxi-item [ratio]="1">
//               <span class="fa fa-trash" title="Delete" style="text-align: right;" (click)="removeSystemMaterial(item)"></span>
//             </dxi-item>
//             <dxi-item [ratio]="1">
//               <span class="fa fa-save" title="Save" style="text-align: right;" (click)="editSystemMaterial(item)"></span>
//             </dxi-item> -->
//     </table>
//   </div>