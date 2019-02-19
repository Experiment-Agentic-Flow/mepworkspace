import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-gna',
  templateUrl: './gna.component.html',
  styleUrls: ['./gna.component.css']
})
export class GnaComponent implements OnInit {

  @Input() generalExpenses;

  constructor() { }

  ngOnInit() {
  }

}
