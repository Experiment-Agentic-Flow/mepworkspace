import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { SelectionGroupingModel } from '@hcworkspace/shared/ui';
import { NotificationService } from '../../services/notification.service';
import { SummaryNotificationModel } from '../../models/summary-notification.model';
import { Observable } from 'rxjs';
import { GroupPickerService } from '../../services/grouping.service';
import { tap } from 'rxjs/operators';
@Component({
  selector: 'mep-summary-toolbar',
  templateUrl: './summary-toolbar.component.html',
  styleUrls: ['./summary-toolbar.component.scss'],
})
export class SummaryToolbarComponent implements OnInit {
  @Output() groupingIdsChanged = new EventEmitter<string[]>();

  groupingIds: string[] = [];
  allGroups$: Observable<SelectionGroupingModel[]>;
  toolbarPopupVisible = false;
  activeToolbarPopupTarget;
  activeToolbarButton;
  notifications$: Observable<SummaryNotificationModel[]>;

  constructor(private notificationService: NotificationService, private groupingService: GroupPickerService) {}

  ngOnInit() {
    this.allGroups$ = this.groupingService.allGroups$;
    this.notifications$ = this.notificationService.notifications$.pipe(
      tap((notifications) => {
        if (this.toolbarPopupVisible) {
          this.toolbarPopupVisible = notifications.length > 0;
        }
      })
    );
    this.groupingService.selectedGroupIds$.subscribe((data) => {
      this.groupingIds = data;
    });
  }

  onItemGroupingsChanged() {
    this.groupingService.setSelectedGroups(this.groupingIds);
  }

  onToolbarButtonClicked = (_, toolbarButtonKey) => {
    this.activeToolbarButton = toolbarButtonKey;
    this.activeToolbarPopupTarget = '#' + toolbarButtonKey;
    this.toolbarPopupVisible = !this.toolbarPopupVisible;
  };

  onShown(event) {
    setTimeout((_) => event.component.repaint()); // Immediately redraw popup in order to resize to contents
  }

  onContentReady(e) {
    // Unable to remove padding without use of ng-deep so having to force it here to keep change local to component
    const contentElement = e.component.content();
    e.component['_$content'][0].style.padding = contentElement.style.padding = '0';
  }
}
