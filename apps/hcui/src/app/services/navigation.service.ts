import { Injectable } from "@angular/core";
import { Observable, combineLatest } from "rxjs";
import { map } from "rxjs/operators";
import { TranslocoService } from "@ngneat/transloco";
import { LicenseFacade } from "@hcworkspace/shared/mep-license/data-access";
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { HideSystemsService } from './hide-systems.service';

@Injectable({ providedIn: 'root' })
export class NavigationService {
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  menuEstimateSetupItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  hideSystems$: Observable<boolean>;

  constructor(private estimateFacade: EstimatesFacade, private drawingsFacade: DrawingsFacade, private licenseFacade: LicenseFacade, private translocoService: TranslocoService, private hideSystemsService: HideSystemsService) {
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.buildMainMenu();
    this.buildEstimateSetupMenu();
  }

  buildMainMenu() {
    const menuText$ = this.translocoService.selectTranslateObject('menu');

    const estimateSetupLink$ = combineLatest([menuText$, this.licenseFacade.featureScheduleItems$, this.estimateFacade.estimateSetupUrlForEstimate$]).pipe(
      map(([menuText, featureScheduleItems, estimateSetupLink]) => {
        return featureScheduleItems ? [{ text: menuText.estimateSetup, link: estimateSetupLink, dataTest: 'estimate-setup-link' }] : []
      })
    );
    const drawingsLink$ = combineLatest([menuText$, this.estimateFacade.selectedEstimate$, this.licenseFacade.featureScheduleItems$]).pipe(
      map(([menuText, estimate, featureScheduleItems]) => {
        const entry = [];
        const isEstimateNoPhysicalDrawings = estimate && estimate.physicalDrawings && estimate.physicalDrawings.length === 0;
        if ((isEstimateNoPhysicalDrawings && !featureScheduleItems) || estimate?.version === 2) {
          entry.push({ text: menuText.drawings, link: '/drawings', dataTest: 'drawings-link' });
        }
        return entry;
      })
    );
    const systemsLink$ = combineLatest([menuText$, this.licenseFacade.featureScheduleItems$, this.hideSystems$]).pipe(
      map(([menuText, featureScheduleItems, hideSystems]) => {
        return (featureScheduleItems || hideSystems) ? [] : [{ text: menuText.systems, link: '/systems', dataTest: 'systems-link' }]
      })
    );
    const takeOffLink$ = combineLatest([menuText$, this.estimateFacade.selectedEstimate$, this.drawingsFacade.allDrawings$]).pipe(
      map(([menuText, estimate, drawings]) => {
        const showTicksheet = (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length > 0) || drawings.filter(x => x.isDigitalDrawing).length === 0;
        return [{ text: menuText.takeoff, link: showTicksheet ? '/ticksheet' : '/takeoff', dataTest: 'takeoff-link' }]
      })
    );
    const summaryLink$ = menuText$.pipe(
      map((menuText) => [{ text: menuText.summary, link: '/summary', dataTest: 'summary-link' }])
    );
    const closeOutLink$ = menuText$.pipe(
      map((menuText) => [{ text: menuText.closeout, link: '/closeout', dataTest: 'closeout-link' }])
    );

    this.menuItems$ = combineLatest([estimateSetupLink$, drawingsLink$, systemsLink$, takeOffLink$, summaryLink$, closeOutLink$]).pipe(
      map(([estimateSetup, drawings, systems, takeoff, summary, closeout]) => {
        return [].concat(estimateSetup, drawings, systems, takeoff, summary, closeout);
      })
    );
  }

  buildEstimateSetupMenu() {
    const menuText$ = this.translocoService.selectTranslateObject('menu');

    this.menuEstimateSetupItems$ = combineLatest([menuText$, this.estimateFacade.selectedEstimate$, this.hideSystems$]).pipe(
      map(([menuText, estimate, hideSystems]) => {
        const estimateSetupMenu = [];

        if (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length === 0) {
          estimateSetupMenu.push({ text: menuText.drawings, link: 'estimate-setup/drawings', dataTest: 'drawings-link' })
        }
        estimateSetupMenu.push({ text: menuText.scheduleItems, link: 'estimate-setup/scheduleitems', dataTest: 'scheduleitems-link' });
        if (!hideSystems) {
          estimateSetupMenu.push({ id: "estimateSetupSystems", text: menuText.systems, link: 'estimate-setup/systems', dataTest: 'systems-link' });
        }
        return estimateSetupMenu;
      })
    );
  }
}
