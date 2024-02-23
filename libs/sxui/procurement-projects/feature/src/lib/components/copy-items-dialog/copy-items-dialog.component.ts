import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from "@angular/core";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { SxuiProjectsFacade } from "@hcworkspace/sxui/procurement-projects/data-access";
import { TranslocoService } from "@ngneat/transloco";
import { Subject } from "rxjs";

@Component({
  selector: 'mep-copy-items-dialog',
  templateUrl: './copy-items-dialog.component.html',
  styleUrls: ['./copy-items-dialog.component.scss']
})
export class CopyItemsDialogComponent implements OnInit, OnDestroy {
  @Input() isPopUpVisible: boolean;
  @Output() close: EventEmitter<boolean> = new EventEmitter();
  @Output() copyCompleted: EventEmitter<boolean> = new EventEmitter();

  private unsubscribe$ = new Subject<void>();
  showSpinner = false;
  allBomsTabActive = true;
  isDisabled = true;
  tabs = [];

  constructor(
    private projectsFacade: SxuiProjectsFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
  ) {}

  ngOnInit(): void {
    this.setupTabs();
  }

  setupTabs() {
    this.tabs = [
      {
        active: true,
        id: 'allBomsTab',
        label: this.translocoService.translate('procurementProjects.copyItemsDialog.allBomsTab'),
      },
      {
        active: false,
        id: 'createNewTab',
        label: this.translocoService.translate('procurementProjects.copyItemsDialog.createNewTab'),
      },
    ];
  }

  onCopyEvent() {
    
  }

  onTabChange(event: any) {
    this.tabs.forEach(x => x.active = false);
    this.tabs.find(x => x.id === event.detail).active = true;

    this.allBomsTabActive = this.isAllBomsTabActive();
  }

  isAllBomsTabActive(): boolean {
    return this.tabs.find(x => x.active).id === 'allBomsTab';
  }

  closePopUp() {
    this.close.emit();
  }

  ngOnDestroy() {
    this.close.emit(false);
    this.unsubscribe$.next();
  }
}