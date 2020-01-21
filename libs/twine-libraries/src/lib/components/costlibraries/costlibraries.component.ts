import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hcworkspace-costlibraries',
  templateUrl: './costlibraries.component.html',
  styleUrls: ['./costlibraries.component.scss']
})
export class CostLibrariesComponent {
  constructor(private router: Router, private translation: TranslocoService) { }

  btnClick() {
    return this.router.navigate([`/libraries/costs/create`]);
  }

  newCostLibraryFromScratch() {
    this.router.navigate(["/libraries/costs/create"]);
  }
}
