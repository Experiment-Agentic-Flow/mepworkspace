import { Component, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-view-options',
  templateUrl: './view-options.component.html',
  styleUrls: ['./view-options.component.scss'],
})
export class ViewOptionsComponent implements OnInit {
  optionsIds = { viewOptions: 'view-options', saveAs: 'save-as', deleteView: 'delete-view' };
  disableMenuItem: boolean = false;
  menuItemsShown = false;
  constructor(private stateService: StateService) {}

  ngOnInit(): void {}

  onItemClick(event: any) {
    if (event.itemData.id === this.optionsIds.saveAs) {
      this.stateService.toggleCreateViewDialog(true);
    }
  }

  onSubmenuShown() {
    this.menuItemsShown = true;
  }

  onSubmenuHidden() {
    this.menuItemsShown = false;
  }
}
