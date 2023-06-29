import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-assembly-takeoff-detail',
  templateUrl: './assembly-takeoff-detail.component.html',
  styleUrls: ['./assembly-takeoff-detail.component.scss'],
})
export class AssemblyTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  isDestroyed$ = new Subject<void>();
  isCountDisabled = true;
  isLengthDisabled = true;

  // isCountDisabled$ = this.assemblyTakeoffFacade.assemblyType$.pipe(
  //   map((assemblyType) => assemblyType === AssemblyType.Length)
  // );

  // isLengthDisabled$ = this.assemblyTakeoffFacade.assemblyType$.pipe(
  //   map((assemblyType) => assemblyType === AssemblyType.Count)
  // );

  constructor(private assemblyTakeoffFacade: AssemblyTakeoffFacade, private sharedTakeoffFacade: SharedTakeoffFacade) 
  { }

  ngOnInit(): void {
    this.setupTakeoffForm();

    this.sharedTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((takeoff) => {
        this.takeoffForm.controls.description.setValue(takeoff.description, { emitEvent: false });
      });

    this.assemblyTakeoffFacade.assemblyType$.pipe(takeUntil(this.isDestroyed$)).subscribe((assemblyType) => {
      this.isCountDisabled = assemblyType === AssemblyType.Length;
      this.isLengthDisabled = assemblyType === AssemblyType.Count;
    });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('description', new FormControl('', []));
  }

  countChanged(count) {
    this.assemblyTakeoffFacade.countChanged(count);
  }

  lengthChanged(length) {
    this.assemblyTakeoffFacade.lengthChanged(length);
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
