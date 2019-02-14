import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-sub-contractors',
  templateUrl: './sub-contractors.component.html',
  styleUrls: ['./sub-contractors.component.css']
})
export class SubContractorsComponent implements OnInit {

  @Input() subContractors;

  constructor() { }

  ngOnInit() {
  }

}
