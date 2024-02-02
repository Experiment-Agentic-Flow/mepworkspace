import { Component } from '@angular/core';

@Component({
  selector: 'sysque-circuit-parameter-container',
  templateUrl: './circuit-parameter-container.component.html',
  styleUrls: ['./circuit-parameter-container.component.scss'],
})
export class CircuitParameterContainerComponent {

  menuState: Map<string, boolean> = new Map<string, boolean>();
  showCircuitFilter = false;
  showConduitFilter = false;
  showContainmentFilter = false;
  showPanelCircuitFilter = false;
  projects = ['project1', 'project2', 'project3'];

  constructor() {
    this.menuState.set("circuit", true);
    this.menuState.set("conduitData", false);
    this.menuState.set("cableTrayData", false);
    this.menuState.set("viewPanel", false);
  }

  onClick(targetKey: string) {
    this.menuState.forEach((value, key) => {
      if (key === targetKey) {
        this.menuState.set(key, true);
      } else {
        this.menuState.set(key, false);
      }
    });

    if (targetKey == "viewPanel") {
      this.showPanelCircuitFilter = true;
    }
    else {
      this.showPanelCircuitFilter = false;
    }

    if (targetKey == "conduitData") {
      this.showConduitFilter = true;
    }
    else {
      this.showConduitFilter = false;
    }

    if (targetKey == "cableTrayData") {
      this.showContainmentFilter = true;
    }
    else {
      this.showContainmentFilter = false;
    }

    if (targetKey == "circuit") {
      this.showCircuitFilter = true;
    }
    else {
      this.showCircuitFilter = false;
    }
  }

  onColorValueChange(e: any) {
    console.log(e);
  }
}
