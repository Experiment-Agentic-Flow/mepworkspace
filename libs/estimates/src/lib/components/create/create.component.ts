import { Component, OnInit } from '@angular/core';
import { EstimateViewModel } from '@hcworkspace/persist';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  estimateViewModel: EstimateViewModel;
  user: string;

  popupVisible: boolean;

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.user  = this.route.snapshot.data['user'];
    
    console.log("user = " + this.user);
  }

  onEstimateCreated() {
    this.popupVisible = false;
  }

  onEstimateSaveCanceled() {
    this.popupVisible = false;
  }

  createEstimate() {
    this.estimateViewModel = new EstimateViewModel(this.user);
    this.popupVisible = true;
  }

  testButton(){
    console.log("Testing")
  }
}
