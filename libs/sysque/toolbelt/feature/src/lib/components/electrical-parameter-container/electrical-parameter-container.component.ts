import { Component } from '@angular/core';
import { Store } from '@ngrx/store';


@Component({
  selector: 'hcworkspace-electrical-parameter-container',
  templateUrl: './electrical-parameter-container.component.html',
  styleUrls: ['./electrical-parameter-container.component.scss'],
})
export class ElectricalParameterContainerComponent {
  menuState:Map<string,boolean>=new Map<string,boolean>();
  constructor(){
    this.menuState.set("circuit",true);
    this.menuState.set("conduitData",false);
    this.menuState.set("cableTrayData",false);
    this.menuState.set("viewPanel",false);
  }
  onClick(targetKey:string){
    this.menuState.forEach((value, key) => {
      if (key === targetKey) {
        this.menuState.set(key, true);
      } else {
        this.menuState.set(key, false);
      }
    });
    
  }
}
