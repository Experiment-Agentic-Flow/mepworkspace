import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-create-custom-item-extended-detail',
  templateUrl: './create-custom-item-extended-detail.component.html',
  styleUrls: ['./create-custom-item-extended-detail.component.scss'],
})
export class CreateCustomItemExtendedDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  private unsubscribe$ = new Subject<void>();
  readonly withoutEmit = { emitEvent: false };

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.updateFormOnTakeoffChange();
    this.updateTakeoffOnFormEdit();
  }

  private updateFormOnTakeoffChange() {
    this.sharedTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((takeoff) => {
        this.takeoffForm.controls.itemType.setValue(takeoff.itemType, this.withoutEmit);
      });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('itemType', new FormControl('', []));
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.itemType.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe((itemType) => {
      this.sharedTakeoffFacade.updateTakeoffItemType(itemType);
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
