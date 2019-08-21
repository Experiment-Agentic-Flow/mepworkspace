import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css']
})
export class EstimatesComponent {
  constructor(private readonly router: Router){}

  estimateNavigation(id: string){
    this.router.navigate([`/estimates/${id}`]);
  }

  createNavigation(){
    alert("TODO: Modal dialog to create estimate");
  }
}
