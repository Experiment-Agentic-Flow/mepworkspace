import { Component } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitPrimaryDrawingFacade,
} from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';

@Component({
  selector: 'mep-split-primary-drawing-button',
  templateUrl: './split-primary-drawing-button.component.html',
  styleUrls: ['./split-primary-drawing-button.component.scss'],
})
export class SplitPrimaryDrawingButtonComponent {
  isPrimaryDrawingDetachable$ = this.stateService.isPrimaryDrawingDetachable$;
  isPrimaryDrawingDetached: boolean;

  constructor(
    public stateService: PrimaryDrawingStateService,
    private primaryDrawingFacade: SplitPrimaryDrawingFacade,
    private router: Router
  ) {
    this.primaryDrawingFacade.isPrimaryDrawingDetached$.pipe(takeUntilDestroyed()).subscribe((isDetached) => {
      if (this.isThisWindowPrimaryDrawing()) {
        return;
      }

      this.isPrimaryDrawingDetached = isDetached;
      // if (isDetached) {
      //   const url = this.router.serializeUrl(this.router.createUrlTree(['primary-drawing']));

      //   window.name = PRIMARY_APPLICATION_WINDOW_NAME;
      //   const primaryDrawingWindow = window.open(url, '_blank');
      //   primaryDrawingWindow['stateOptions'] = { isPrimaryDrawing: true };

      //   console.log('splitPrimaryDrawingWindow');
      //   this.router.navigate(['split-window-takeoff']);
      // } else {
      //   // console.log('combinePrimaryDrawingWindow');
      //   this.router.navigate(['graphical-takeoff']);
      // }
      if (!isDetached) {
        this.router.navigate(['graphical-takeoff']);
      }
    });
  }

  splitPrimaryDrawingWindow() {
    if (this.isPrimaryDrawingDetached) {
      return;
    }
    this.primaryDrawingFacade.splitPrimaryDrawing();

    const url = this.router.serializeUrl(this.router.createUrlTree(['primary-drawing']));

    window.name = PRIMARY_APPLICATION_WINDOW_NAME;
    const primaryDrawingWindow = window.open(url, '_blank');
    primaryDrawingWindow['stateOptions'] = { isPrimaryDrawingDetached: true };

    console.log('splitPrimaryDrawingWindow');
    this.router.navigate(['split-window-takeoff']);
  }

  combinePrimaryDrawingWindow() {
    if (!this.isPrimaryDrawingDetached) {
      return;
    }
    this.primaryDrawingFacade.combinePrimaryDrawing();
  }

  private isThisWindowPrimaryDrawing(): boolean {
    return Boolean(window['stateOptions'] && window['stateOptions'].isPrimaryDrawing);
  }
}
