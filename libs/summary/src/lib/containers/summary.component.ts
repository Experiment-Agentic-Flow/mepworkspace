import { Component, OnInit } from "@angular/core";

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html'
})
export class SummaryComponent implements OnInit {

  activeComponent: any;

  constructor() {

  }

  ngOnInit() {

  }

  onActivate(componentReference) {
    console.log(componentReference);
    this.activeComponent = componentReference;
    this.activeComponent.testEmitter.subscribe((data) => {
      console.log(data);
    })
  }

}
