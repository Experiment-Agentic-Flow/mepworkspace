import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-custom-items-takeoff-detail',
  templateUrl: './custom-items-takeoff-detail.component.html',
  styleUrls: ['./custom-items-takeoff-detail.component.scss'],
})
export class CustomItemsTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;

  private unsubscribe$ = new Subject<void>();
  catalogNumber: string;

  constructor(
    private customItemsTakeoffFacade: CustomItemsTakeoffFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade
  ) {}

  ngOnInit(): void {
    this.setupTakeoffForm();

    this.customItemsTakeoffFacade.contentSize$.pipe(takeUntil(this.unsubscribe$)).subscribe((contentSize) => {
      this.takeoffForm.controls.size.setValue(contentSize, { emitEvent: false });
    });
    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeTakeoff) => {
      this.takeoffForm.controls.description.setValue(activeTakeoff.description, { emitEvent: false });
      this.catalogNumber = activeTakeoff.catalogNumber;
    });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('description', new FormControl<string>('', []));
    this.takeoffForm.addControl('size', new FormControl<string>('', []));
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
