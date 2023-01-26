import { Component, OnInit, OnDestroy } from '@angular/core';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-gainsight-help-center',
  templateUrl: './gainsight-help-center.component.html',
  styleUrls: ['./gainsight-help-center.component.scss'],
})
export class GainsightHelpCenterComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  isGainsightBotPopoverVisible$ = this.navigationFacade.isGainsightBotPopoverVisible$;

  isGainsightBotStarted = false;
  isGainsightBotPopoverVisible = false;

  constructor(private navigationFacade: NavigationFacade, private aptrinsicService: AptrinsicService) {}

  ngOnInit(): void {
    this.navigationFacade.isGainsightBotPopoverVisible$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isGainsightBotPopoverVisible) => {
        this.isGainsightBotPopoverVisible = isGainsightBotPopoverVisible;

        if (!isGainsightBotPopoverVisible) {
          this.aptrinsicService.aptrinsicBot('hide');
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  toggleGainsightBot() {
    if (!this.isGainsightBotStarted) {
      this.startGainsightBot();
    } else if (!this.isGainsightBotPopoverVisible) {
      this.getGainsightBot();
    } else {
      // must be started and shown, so only remaining intention is to hide
      this.navigationFacade.setGainsightPopover(false);
    }
  }

  startGainsightBot() {
    this.navigationFacade.setUserSettingsPopover(false);

    this.aptrinsicService.aptrinsicBot('start', {
      id: this.aptrinsicService.ID_KnowledgeBot,
      fetchDefault: true,
      onDone: this.startGainsightBotDone(),
      onError: console.error,
    });
  }

  getGainsightBot() {
    this.aptrinsicService.aptrinsicBot('get', {
      fetchDefault: true,
      id: this.aptrinsicService.ID_KnowledgeBot,
      onDone: this.getGainsightBotDone(),
      onError: console.error,
    });
  }

  startGainsightBotDone() {
    this.isGainsightBotStarted = true;
    this.navigationFacade.setUserSettingsPopover(false);
    this.navigationFacade.setGainsightPopover(true);
  }

  getGainsightBotDone() {
    this.navigationFacade.setUserSettingsPopover(false);
    this.navigationFacade.setGainsightPopover(true);
    this.aptrinsicService.aptrinsicBot('show');
  }
}
