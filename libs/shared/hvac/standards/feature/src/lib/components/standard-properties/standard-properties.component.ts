import { Component, OnDestroy, OnInit } from '@angular/core';
import { BehaviorSubject, Subject, combineLatest } from 'rxjs';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { takeUntil, withLatestFrom } from 'rxjs/operators';
import { UiStandard, ToolbarOptions } from '@hcworkspace/shared/hvac/standards/model';
import { GeneralPropertiesComponent } from './general-properties/general-properties.component';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { DxTemplateModule } from 'devextreme-angular/core';
import { DxiItemModule } from 'devextreme-angular/ui/nested';
import { DxToolbarModule } from 'devextreme-angular';
import { AngularSplitModule } from 'angular-split';
import { NgIf, NgClass, AsyncPipe } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@ngneat/transloco';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
    selector: 'hvac-standards-standard-properties',
    templateUrl: './standard-properties.component.html',
    styleUrls: ['./standard-properties.component.scss'],
    standalone: true,
    imports: [
        TranslocoModule,
        SharedUserInterfaceMepSpinnerModule,
        NgIf,
        AngularSplitModule,
        DxToolbarModule,
        DxiItemModule,
        DxTemplateModule,
        AngularSvgIconModule,
        GeneralPropertiesComponent,
        NgClass,
        AsyncPipe,
    ],
    providers: [
      {
        provide: TRANSLOCO_SCOPE,
        useFactory: featureScopeFactory,
        multi: true,
      }
    ]
})
export class StandardPropertiesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  isPropertiesViewVisible$ = new BehaviorSubject(false);
  activeToolbarItem: ToolbarOptions = ToolbarOptions.GeneralProperties;
  standard: UiStandard;
  selectedStandardId: string;

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
  ) { }

  ngOnInit(): void {

    combineLatest([this.hvacStandardsFacade.selectedStandardId$, this.hvacStandardsFacade.standards$])
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.hvacStandardsFacade.selectedShopId$))
      .subscribe(([[selectedStandardId, standards], shopId]) => {
        if (selectedStandardId && shopId && standards) {
          this.selectedStandardId = selectedStandardId;
          this.standard = standards.find(standard => standard.id === this.selectedStandardId);;
        }
      });
  }

  // used for setting toolbar active state
  get toolbarOptions() {
    return ToolbarOptions;
  }

  get hasStandard() {
    return !!this.standard;
  }

  get hasPressureClasses() {
    return this.standard?.pressureClasses?.length > 0;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
