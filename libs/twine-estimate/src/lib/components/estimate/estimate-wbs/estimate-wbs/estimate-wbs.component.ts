import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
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
export class EstimateWbsComponent implements OnInit {

  isSidePanel: boolean = false;
  moreItems: DropdownItem[] = [];
  allEstimateWbsTypes: WbsTypeDto[];
  @Output() createPanelView = new EventEmitter();
  @ViewChild('sidePanel2', { static: false }) sidePanel2: SidePanelComponent;

  private unsubscribe = new Subject<void>();

  constructor(private translation: TranslocoService, private systemWbsesFacade: SystemwbsesFacade) { }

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
      
    this.systemWbsesFacade.allSystemWbses$.subscribe(data=> {
      if(data) {
        this.allEstimateWbsTypes = data.filter(wt => wt.wbsTypeClient == WbsTypeClients.estimate)
      }
    });
  }

  onOpenSidePanel2() {
    if(this.createPanelView)
      this.createPanelView.emit();
  }

  onCloseSidePanel() {
    this.isSidePanel = false;
  }

  loadMoreMenu() {
    this.moreItems.clear();

    var moreMenuItems = new DropdownItem(this.translation.translate('delete'));
    moreMenuItems.key = MoreKeys.Delete;
    this.moreItems.push(moreMenuItems);
  }

}
