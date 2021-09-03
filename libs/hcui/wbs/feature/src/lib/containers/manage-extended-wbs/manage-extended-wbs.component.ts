import { Component, Input, OnInit } from '@angular/core';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'mep-manage-extended-wbs',
  templateUrl: './manage-extended-wbs.component.html',
  styleUrls: ['./manage-extended-wbs.component.scss'],
})
export class ManageExtendedWbsComponent implements OnInit {
  @Input() isSliderOpened: boolean;
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;

  private isDeleteButtonEnabledSource: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isDeleteButtonEnabled$ = this.isDeleteButtonEnabledSource.asObservable();

  constructor(private wbsFacade: WbsFacade) {}

  ngOnInit() {}

  onCancel() {
    this.wbsFacade.toggleManageWbsSlider(false);
  }

  deleteSelectedNode() {}
}
