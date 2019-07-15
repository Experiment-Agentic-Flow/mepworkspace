import { Component } from "@angular/core";
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: "twine-estimate",
  templateUrl: "./estimate.component.html",
  styleUrls: [
      "./estimate.component.css"
  ]
})
export class EstimateComponent{
  estimateId: string;

  constructor(private route: ActivatedRoute){

  }
  ngOnInit() {
    this.sub = this.route.params.subscribe(params => {
      this.estimateId = params['estimateId'];
    });
  }

  private sub: any;
}