import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
})
export class AssemblyBuilderComponent implements OnInit {
  isAssemblyValid = true;

  constructor() {}

  ngOnInit() {}
  
  onValidateAssembly(e) {
    this.isAssemblyValid = e;
  }
}
