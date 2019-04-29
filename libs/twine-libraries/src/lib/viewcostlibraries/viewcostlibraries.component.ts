import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CreateComponent } from '../components/costlibraries/create/create.component';

@Component({
  selector: 'hcworkspace-viewcostlibraries',
  templateUrl: './viewcostlibraries.component.html',
  styleUrls: ['./viewcostlibraries.component.scss']
})
export class ViewCostLibrariesComponent implements OnInit, OnDestroy {
  newCostLibraries = null;


  constructor(private router: Router, private createComponent: CreateComponent) { }

  ngOnInit() {
    this.newCostLibraries = localStorage.getItem(this.createComponent.key);

  }
  ngOnDestroy() {
    localStorage.removeItem(this.createComponent.key);
  }

}
