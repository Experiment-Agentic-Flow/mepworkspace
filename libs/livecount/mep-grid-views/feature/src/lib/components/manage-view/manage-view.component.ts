import { Component, Input, OnInit } from '@angular/core';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-manage-view',
  templateUrl: './manage-view.component.html',
  styleUrls: ['./manage-view.component.scss'],
  standalone: false
})
export class ManageViewComponent implements OnInit {
  @Input() gridState: any;
  @Input() groupInfo: string[];
  @Input() inactiveColumnsInfo: string[];

  isPopupVisible$: Observable<boolean>;

  constructor(private mepGridViewsFacade: MepGridViewsFacade) {}

  ngOnInit(): void {
    this.isPopupVisible$ = this.mepGridViewsFacade.isPopupVisible$;
  }

  onSaveViewCanceled() {
    this.mepGridViewsFacade.showCreateViewDialog(false);
  }
}
