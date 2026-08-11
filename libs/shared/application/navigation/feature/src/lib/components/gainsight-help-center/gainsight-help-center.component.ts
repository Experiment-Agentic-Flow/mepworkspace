import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-gainsight-help-center',
  templateUrl: './gainsight-help-center.component.html',
  styleUrls: ['./gainsight-help-center.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GainsightHelpCenterComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  isGainsightBotPopoverVisible$ = this.navigationFacade.isGainsightBotPopoverVisible$;

  isGainsightBotPopoverVisible = false;

  constructor(
    private navigationFacade: NavigationFacade,
    private aptrinsicService: AptrinsicService
  ) {}

  ngOnInit(): void {
    this.navigationFacade.isGainsightBotPopoverVisible$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isGainsightBotPopoverVisible) => {
        this.isGainsightBotPopoverVisible = isGainsightBotPopoverVisible;

        if (!isGainsightBotPopoverVisible) {
          this.aptrinsicService.aptrinsicBot('close');
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  toggleGainsightBot() {
    if (!this.isGainsightBotPopoverVisible) {
      this.showGainsightBot();
    } else {
      // must be started and shown, so only remaining intention is to hide
      this.navigationFacade.setGainsightPopover(false);
    }
  }

  showGainsightBot() {
    this.navigationFacade.setUserSettingsPopover(false);
    this.navigationFacade.setGainsightPopover(true);
    this.aptrinsicService.aptrinsicBot('show');
    this.aptrinsicService.aptrinsicBot('open');
  }
}
