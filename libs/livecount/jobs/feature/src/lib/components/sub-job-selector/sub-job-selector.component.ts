import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-sub-job-selector',
  templateUrl: './sub-job-selector.component.html',
  styleUrls: ['./sub-job-selector.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubJobSelectorComponent implements OnInit, OnDestroy {
  subJobSelected = false;
  subJobs: SubJob[] = [];
  selectedSubJob: SubJob;
  private unsubscribe = new Subject<void>();

  constructor(
    private estimateFacade: EstimatesFacade,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.estimateFacade.selectedEstimateSubJobs$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedEstimateSubJobs) => {
        this.subJobs = selectedEstimateSubJobs;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  subJobChange(subJob: SubJob) {
    this.subJobSelected = true;
    this.selectedSubJob = subJob;
  }

  continueWithMasterJob() {
    this.estimateFacade.clearSelectedSubJob();
    this.navigateToDrawings();
  }

  selectSubJob() {
    this.estimateFacade.selectSubJob(this.selectedSubJob);
    this.navigateToDrawings();
  }

  private navigateToDrawings() {
    this.router.navigate(['drawings']);
  }
}
