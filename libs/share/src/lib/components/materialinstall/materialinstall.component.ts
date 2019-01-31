import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MaterialViewModel, InstallType } from '@hcworkspace/persist';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'mep-materialinstall',
  templateUrl: './materialinstall.component.html',
  styleUrls: ['./materialinstall.component.scss']
})
export class MaterialinstallComponent implements OnInit {
  @Input() materialInstallList: MaterialViewModel[];
  @Input() selectedMaterial: number;
  @Input() selectedInstall: number;
  @Input() used: boolean;

  @Output() materialSelected: EventEmitter<any> = new EventEmitter();
  @Output() jointSelected: EventEmitter<any> = new EventEmitter();
  @Output() removeMaterialJointSelected: EventEmitter<any> = new EventEmitter();
  installTypeList: InstallType[];

  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() {
    // for debugging
    // const materialInstallList = this.materialInstallList;
    // const materialSelected = this.selectedMaterial;
    // const installSelected = this.selectedInstall;
    // console.log("selectedMaterial: " + this.selectedMaterial);
    // console.log("selectedInstall: " + this.selectedInstall);

    //get the respective joints for the material that was passed in
    //devnote: this.selectedMaterial will be null when adding a new material with the "add material" action
    if (this.selectedMaterial !== null && this.materialInstallList !== undefined) {
      const materialSelectedInit = this.materialInstallList.find(x => x.materialID === this.selectedMaterial);
      this.installTypeList = materialSelectedInit.installTypes;
    }
  }

  onMaterialChanged(material: MaterialViewModel) {
    this.installTypeList = material.installTypes;
    this.materialSelected.emit(material);
  }


  onJointChanged(joint: InstallType) {
    this.jointSelected.emit(joint);
  }

  removeMaterialInstall() {
    this.removeMaterialJointSelected.emit();
  }
}
