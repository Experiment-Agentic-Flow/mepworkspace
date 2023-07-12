import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade, TakeoffMeasureFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Subject } from 'rxjs';
import { filter, map, skip, takeUntil } from 'rxjs/operators';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-assembly-takeoff-detail',
  templateUrl: './assembly-takeoff-detail.component.html',
  styleUrls: ['./assembly-takeoff-detail.component.scss'],
})
export class AssemblyTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  isDestroyed$ = new Subject<void>();

  isCountDisabled$ = this.assemblyTakeoffFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Length)
  );

  isLengthDisabled$ = this.assemblyTakeoffFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Count)
  );

  constructor(
    private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private takeoffMeasureFacade: TakeoffMeasureFacade
  ) {}

  ngOnInit(): void {
    this.assemblyTakeoffFacade.assemblyType$.pipe(
      takeUntil(this.isDestroyed$),
      skip(1))
      .subscribe((assemblyType) => {
        console.log(assemblyType)
      if (assemblyType === AssemblyType.Count){
        this.takeoffMeasureFacade.measureTypeSelected(ItemMeasureType.Count);
      }
      else{
        this.takeoffMeasureFacade.measureTypeSelected(ItemMeasureType.Length);
      }
     
    });

    this.setupTakeoffForm();

    this.sharedTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((takeoff) => {
        this.takeoffForm.controls.description.setValue(takeoff.description, { emitEvent: false });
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
