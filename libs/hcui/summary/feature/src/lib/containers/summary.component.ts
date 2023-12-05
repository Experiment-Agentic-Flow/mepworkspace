import { Component, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { BehaviorSubject, Observable, Subject, map, of, takeWhile } from 'rxjs';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import {
  MEPToolbarItem,
  createToolbarItem,
  defaultCustomButtonToolbarItem
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements OnDestroy, CanComponentDeactivate {
  sendBomHidden$ = new BehaviorSubject(true);
  disableSendBom$ = new BehaviorSubject(true);
  isAlive = true;
  cannotDeactivate = false;
  toolbarItems = [];

  updatePricesText = "";
  sendBOMText = "";

  constructor(
    private summaryFacade: SummaryFacade,
    private dialogService: MepDialogService,
    private licenseFacade: LicenseFacade, 
    private translocoService: TranslocoService
  ) {}

  onGridSelectionChanged(event: boolean) {
    if(event) {
      this.disableSendBom$.next(false);
    } else {
      this.disableSendBom$.next(true);
    }
  }

  onEmptyValueChanged(property: keyof EstimateLineItem) {
    switch (property) {
      case 'netPrice':
      case 'labor':
      case 'discountMultiplier':
        this.summaryFacade.loadSummaryNotifications();
    }
  }

  onQuoteContactFormChanged(event) {
    this.cannotDeactivate = event;
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if (!this.cannotDeactivate) {
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.dialogService.quitCreatingConfirmation().afterClosed$.subscribe((dialogResult: any) => {
      navigateAway$.next(dialogResult);
    });
    return navigateAway$;
  }

  private setupToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCustomButtonToolbarItem,
        id: 'sendBomButtonToolbarItem',
        iconOnly: false,
        text: this.translocoService.translate('summaryFeature.sendBomText'),
        templateCssClass: 'theme-button-secondary btn-sm',
        hideItem$: this.sendBomHidden$,
        disableItem$: this.disableSendBom$,
        tooltipText: this.translocoService.translate('summaryFeature.sendBomTooltip'),
        
      }),
      createToolbarItem({
        ...defaultCustomButtonToolbarItem,
        id: 'updatePricesButtonToolbarItem',
        iconOnly: false,
        text: this.translocoService.translate('summaryFeature.updatePricesText'),
        templateCssClass: 'theme-button-secondary btn-sm'
      })
    ] as MEPToolbarItem[];
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  ngOnInit() {
    this.licenseFacade.featureProcurement$.pipe(takeWhile(() => this.isAlive)).subscribe((hasAccess) => {
      hasAccess = true; //TODO DI: Remove this line when procurement is ready
      if (hasAccess) {
        this.sendBomHidden$.next(false);
      }
    });

    this.sendBOMText = this.translocoService.translate('summaryFeature.sendBomText');
    this.updatePricesText = this.translocoService.translate('summaryFeature.updatePricesText');

    this.setupToolbarItems();
    this.summaryFacade.loadSummaryNotifications();
  }
}
