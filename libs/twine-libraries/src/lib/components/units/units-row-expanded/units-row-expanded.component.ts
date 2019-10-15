import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-units-row-expanded',
  templateUrl: './units-row-expanded.component.html',
  styleUrls: ['./units-row-expanded.component.scss']
})
export class UnitsRowExpandedComponent implements OnInit {

  isExpanded : boolean = true;

  constructor() { }

  ngOnInit() {
  }

}
