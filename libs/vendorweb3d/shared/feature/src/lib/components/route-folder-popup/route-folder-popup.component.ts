import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'mep-route-folder-popup',
  templateUrl: './route-folder-popup.component.html',
  styleUrl: './route-folder-popup.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RouteFolderPopupComponent implements OnInit, OnDestroy {
  @Input() screenType: string;

  isBasicTreeStructure: boolean = false;
  popupConfig = {
    class: 'route-folder-popup',
    width: '448px',
    popupPosition: {
      my: 'center',
      at: 'center',
      offset: '0',
    },
    titleClass: 'route-folder-less-padding',
    contentClass: 'route-folder-less-padding',
    enableBodyScroll: false,
  };

  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private readonly popupControlService: PopupControlService,
    private readonly searchFacade: Vendorweb3dSearchFacade
  ) {}

  ngOnInit(): void {
    this.subscribeToToggleTreeViewBasicStructure();
  }

  handlePopupHiding() {
    this.popupControlService.switchPopup(false, PopupType.RouteFolder);
  }

  private subscribeToToggleTreeViewBasicStructure(): void {
    this.searchFacade.toggleTreeViewBasicStructure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isBasicTreeStructure) => {
        this.isBasicTreeStructure = isBasicTreeStructure;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
