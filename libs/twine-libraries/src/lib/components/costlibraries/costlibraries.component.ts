import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router'

@Component({
  selector: 'hcworkspace-costlibraries',
  templateUrl: './costlibraries.component.html',
  styleUrls: ['./costlibraries.component.scss']
})
export class CostlibrariesComponent implements OnInit {

  constructor(private router: Router) { }

  ngOnInit() {
  }

  btnClick(){
   return this.router.navigate([`/libraries/costs/create`]);
  }
}
