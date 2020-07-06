import { Component, OnInit, ViewChild, Output, EventEmitter, OnDestroy } from '@angular/core';
import { SidePanelComponent, DropdownItem, MoreKeys } from '@hcworkspace/twine-libraries';
import { TranslocoService } from '@ngneat/transloco';
import { WbsTypeClients, SystemwbsesFacade, WbsTypeDto } from '@hcworkspace/twine-persist';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'hcworkspace-estimate-wbs',
  templateUrl: './estimate-wbs.component.html',
  styleUrls: ['./estimate-wbs.component.scss']
})
export class EstimateWbsComponent implements OnInit, OnDestroy {
  moreItems: DropdownItem[] = [];
  allEstimateWbsTypes: WbsTypeDto[];

  @Output() createPanelView = new EventEmitter();

  private unsubscribe = new Subject<void>();

  constructor(private translation: TranslocoService, private systemWbsesFacade: SystemwbsesFacade) {}

  ngOnInit() {
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.loadMoreMenu();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.loadMoreMenu();
      });

    this.systemWbsesFacade.allSystemWbses$.subscribe(data => {
      if (data) {
        this.allEstimateWbsTypes = data.filter(wt => wt.wbsTypeClient == WbsTypeClients.estimate);
      }
    });
  }

  onOpenSidePanel() {
    if (this.createPanelView) {
      this.systemWbsesFacade.clearSelectedWbsTypes();
      this.createPanelView.emit();
    }
  }

  loadMoreMenu() {
    this.moreItems.clear();

    const moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }
}
