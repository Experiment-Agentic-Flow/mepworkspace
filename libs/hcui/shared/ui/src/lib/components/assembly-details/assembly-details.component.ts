import { Component, Input, OnInit } from '@angular/core';
import { AssemblyItemDetails } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-assembly-details',
  templateUrl: './assembly-details.component.html',
  styleUrls: ['./assembly-details.component.scss'],
})
export class AssemblyDetailsComponent implements OnInit {
  @Input() assemblyItems: AssemblyItemDetails[];
  constructor() {}

  ngOnInit(): void {}
}
