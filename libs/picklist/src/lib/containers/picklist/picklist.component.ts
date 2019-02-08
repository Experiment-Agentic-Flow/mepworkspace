import { Component, OnInit, ViewChild } from '@angular/core';
import { DxButtonComponent } from 'devextreme-angular';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-picklist',
  templateUrl: './picklist.component.html',
  styleUrls: ['./picklist.component.scss']
})
export class PicklistComponent implements OnInit {
  @ViewChild("btnAddSystem") btnAddSystem: DxButtonComponent;
  @ViewChild("btnGoBack") btnGoBack: DxButtonComponent;
  @ViewChild("btnBeginTakeoff") btnBeginTakeoff: DxButtonComponent;

  newSystemAddVisible = false;

  constructor(private router: Router) { }

  ngOnInit() {
  }


  addSystem() {
    // this.configuredMaterialsForEstimate.forEach(x=>x.update = false);
    this.newSystemAddVisible = true;
    this.btnAddSystem.disabled = true;
    this.btnGoBack.disabled = true;
  }

  onCancelNewSystem() {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
  }  

  onSaveNewSystem(configuredMaterial: any) {
    this.newSystemAddVisible = false;
    this.btnAddSystem.disabled = false;
    this.btnGoBack.disabled = false;
    this.btnBeginTakeoff.disabled = false;
    // this.onSaveSystemMaterial(configuredMaterial);
  }

  naviagateDrawing() {
    this.router.navigate(['drawings']);
  }

  naviagateTakeoff() {
    this.router.navigate(['takeoff']);
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string): boolean {
    // const selectedSystem = this.configuredMaterialsForEstimate.find(p => p.systemName === systemName && p.id !== id);
    // if (selectedSystem !== undefined) {
    //   return false;
    // }
    return true;
  }



}
