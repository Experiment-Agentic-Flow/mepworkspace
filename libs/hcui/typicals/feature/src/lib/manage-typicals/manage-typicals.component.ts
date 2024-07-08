import { TypicalItemsComponent } from './../typical-items/typical-items.component';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { featureScopeFactory } from '../transloco.scope';
import { SharedUserInterfaceMepDialogModule } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { Observable, Subject, of } from 'rxjs';
import { Router } from '@angular/router';
import { TypicalsWorkBreakdownQuantityComponent } from '../work-breakdown-quantity/work-breakdown-quantity.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TypicalsFacade } from '@hcworkspace/hcui/typicals/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'manage-typicals',
  templateUrl: './manage-typicals.component.html',
  styleUrl: './manage-typicals.component.scss',
  standalone: true,
  imports: [
    CommonModule,
    DxPopupModule,
    TranslocoDirective,
    DxTooltipModule,
    SharedLegacyUiModule,
    SharedUserInterfaceMepDialogModule,
    SharedUserInterfaceMepSpinnerModule,
    TypicalsWorkBreakdownQuantityComponent,
    TypicalItemsComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ManageTypicalsComponent implements OnInit, OnDestroy, OnChanges {
  TYPICALS_OUTLET_NAME = 'aux';

  private readonly unsubscribe$ = new Subject<void>();

  @Input() isEditTypicals: boolean;
  @Output() closeManageTypicalsPopUp: EventEmitter<boolean> = new EventEmitter();
  @Output() typicalsAdded: EventEmitter<any> = new EventEmitter();
  @Output() typicalsEdited: EventEmitter<any> = new EventEmitter();

  isOnSubmit = false;
  errorKey: string = null;
  isSpinnerVisible$: Observable<boolean>;
  isDisabledSaveButton = false;

  constructor(
    private router: Router,
    private typicalsFacade: TypicalsFacade,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[],
    private toastService: MepToastService
  ) {
    this.handleSuccessEvents();
  }

  ngOnInit(): void {
    this.isSpinnerVisible$ = of(false);
  }

  ngOnChanges(): void {
    this.isDisabledSaveButton = false;
    if (this.isEditTypicals) {
      this.isDisabledSaveButton = true;
    }
  }

  closePopUp() {
    this.closeManageTypicalsPopUp.emit(false);

    //remove outlet route
    const outlets = {};
    outlets[this.TYPICALS_OUTLET_NAME] = null;
    this.router.navigate([{ outlets: outlets }]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  onPopupHiding() {
    this.closePopUp();
    this.errorKey = null;
  }

  onSavedTypicals() {
    this.typicalsFacade.saveTypical(true);

    this.closePopUp();
  }

  private handleSuccessEvents() {
    this.typicalsFacade.typicalSaveSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.toastService.success(this.translocoService.translate('typicals.workBreakdown.addTypicalSucces'));
    });
  }
}
