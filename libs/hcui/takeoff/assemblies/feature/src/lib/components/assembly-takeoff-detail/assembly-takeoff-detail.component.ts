import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-assembly-takeoff-detail',
  templateUrl: './assembly-takeoff-detail.component.html',
  styleUrls: ['./assembly-takeoff-detail.component.scss'],
})
export class AssemblyTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;

  isDestroyed$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnInit(): void {
    this.setupTakeoffForm();

    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.isDestroyed$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
    });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('description', new FormControl<string>(''));
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
