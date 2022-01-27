import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { SubJob } from '@hcworkspace/shared/estimates/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mep-select-job',
  templateUrl: './select-job.component.html',
  styleUrls: ['./select-job.component.scss'],
})
export class SelectJobComponent implements OnInit, OnDestroy {
  subJobSelected = false;
  subJobs: SubJob[] = [];
  private unsubscribe = new Subject();

  constructor(private estimateFacade: EstimatesFacade, private router: Router) {}

  ngOnInit(): void {
    this.estimateFacade.selectedEstimate$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedEstimate) => {
      this.subJobs = selectedEstimate?.subJobs;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  subJobChange(e) {
    this.subJobSelected = true;
  }

  continueWithMasterJob() {
    this.router.navigate(['drawings']);
  }
}
