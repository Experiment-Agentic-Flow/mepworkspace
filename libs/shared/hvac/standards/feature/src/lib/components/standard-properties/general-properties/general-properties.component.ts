import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { skip, takeUntil } from 'rxjs/operators';
import { UiStandard } from '@hcworkspace/shared/hvac/standards/model';
import { AsyncPipe } from '@angular/common';
import { SharedUserInterfaceMepSpinnerModule } from '../../../../../../../../user-interface/mep-spinner/src/lib/shared-user-interface-mep-spinner.module';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
    selector: 'hvac-standards-general-properties',
    templateUrl: './general-properties.component.html',
    styleUrls: ['./general-properties.component.scss'],
    standalone: true,
    imports: [
        TranslocoModule,
        SharedUserInterfaceMepSpinnerModule,
        AsyncPipe,
    ],
})
export class GeneralPropertiesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject();
  standards: UiStandard[] = null;
  selectedStandardId: string = null;

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
  ) { }

  ngOnInit(): void {

    this.hvacStandardsFacade.standards$
      // skip is used to ensure data is up to date
      .pipe(takeUntil(this.unsubscribe$), skip(1))
        .subscribe((standards) => {
        if (standards) {
          if (standards?.length > 0 && this.standards !== standards) {
            this.standards = standards;
          }
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
