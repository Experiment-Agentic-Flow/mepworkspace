import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'hcworkspace-cost-library',
  templateUrl: './cost-library.component.html',
  styleUrls: ['./cost-library.component.scss']
})
export class CostLibraryComponent implements OnInit, OnDestroy {
  costLibraryId: number;
  private sub: any;

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.sub = this.route.params.subscribe(params => {
       this.costLibraryId = +params['costLibraryId']; // (+) converts string 'id' to a number
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }
}
