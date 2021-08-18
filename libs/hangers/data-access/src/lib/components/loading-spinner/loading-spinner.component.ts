import { Component, OnInit } from '@angular/core';
import { HangersState } from '@hcworkspace/hangers/data-access';
import { select, Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { getSpinnerLabel, getSpinnerVisible } from '../../+state/hangers.selectors';

@Component({
  selector: 'mep-hangers-spinner',
  templateUrl: './loading-spinner.component.html',
  styleUrls: ['./loading-spinner.component.scss']
})
export class LoadingSpinnerComponent implements OnInit {
  spinnerLabel: string; 
  spinnerVisible: boolean;

  constructor(protected store: Store<HangersState>) {
    this.spinnerVisible = false;
  }

  ngOnInit() {
    this.store.pipe(select(getSpinnerLabel)).subscribe((value : string) => {
      this.spinnerLabel = value;
    });
    this.store.pipe(select(getSpinnerVisible)).subscribe((value : boolean) => {
      this.spinnerVisible = value === undefined ? false : value;
      console.log(this.spinnerVisible);
    });
    console.log(this.spinnerVisible);
  }
}
