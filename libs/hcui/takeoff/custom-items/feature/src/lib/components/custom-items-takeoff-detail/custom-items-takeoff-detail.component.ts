import { Component, inject, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { CustomItemsTakeoffDetailFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-custom-items-takeoff-detail',
  templateUrl: './custom-items-takeoff-detail.component.html',
  styleUrls: ['./custom-items-takeoff-detail.component.scss'],
  providers: [CustomItemsTakeoffDetailFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CustomItemsTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;

  private unsubscribe$ = new Subject<void>();
  catalogNumber: string;
  private coreTakeoffApi = inject(CoreTakeoffApi);

  constructor(private customItemsTakeoffDetailFacade: CustomItemsTakeoffDetailFacade) {}

  ngOnInit(): void {
    this.setupTakeoffForm();

    this.customItemsTakeoffDetailFacade.contentSize$.pipe(takeUntil(this.unsubscribe$)).subscribe((contentSize) => {
      this.takeoffForm.controls.size.setValue(contentSize, { emitEvent: false });
    });
    this.coreTakeoffApi.activeTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeTakeoff) => {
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
