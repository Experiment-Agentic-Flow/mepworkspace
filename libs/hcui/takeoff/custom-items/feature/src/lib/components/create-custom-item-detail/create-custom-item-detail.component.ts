import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-create-custom-item-detail',
  templateUrl: './create-custom-item-detail.component.html',
  styleUrls: ['./create-custom-item-detail.component.scss'],
})
export class CreateCustomItemDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  private unsubscribe$ = new Subject<void>();

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.updateTakeoffForm();

    this.sharedTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((takeoff) => {
        this.takeoffForm.controls.description.setValue(takeoff.description, { emitEvent: false });
        this.takeoffForm.controls.catalogNumber.setValue(takeoff.catalogNumber, { emitEvent: false });
      });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('description', new FormControl('', [Validators.required]));
    this.takeoffForm.addControl('catalogNumber', new FormControl('', []));
  }

  private updateTakeoffForm() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((description) => {
      this.sharedTakeoffFacade.updateTakeoffDescription(description);
    });

    this.takeoffForm.controls.catalogNumber.valueChanges
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((catalogNumber) => {
        this.sharedTakeoffFacade.updateTakeoffCatalogNumber(catalogNumber);
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
