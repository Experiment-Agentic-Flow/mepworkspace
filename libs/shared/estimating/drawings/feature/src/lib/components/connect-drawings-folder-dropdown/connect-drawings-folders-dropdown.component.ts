import { Component, OnInit, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem } from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-connect-drawings-folders-dropdown',
  templateUrl: './connect-drawings-folders-dropdown.component.html',
  styleUrls: ['./connect-drawings-folders-dropdown.component.scss'],
})
export class ConnectDrawingsDropdownFoldersComponent implements OnInit {
  @ViewChild(DxDropDownBoxComponent, { static: false }) dropDownBox: DxDropDownBoxComponent;

  drawingsFilesOrFolders$: Observable<ConnectFileOrFolderItem[]>;
  currentDrawingsSelection$: Observable<
    { type: 'all' } | { type: 'unmanaged' } | { type: 'folder'; id: string; name: string }
  >;

  constructor(private drawingsFacade: DrawingsFacade, private stateService: StateService) {}

  ngOnInit(): void {
    this.stateService.getFilesAndFolders();
    this.drawingsFilesOrFolders$ = this.drawingsFacade.drawingsFilesAndFolders$;
    this.currentDrawingsSelection$ = this.drawingsFacade.currentDrawingsSelection$;
  }

  closeDropdown() {
    this.dropDownBox.instance.close();
  }
}
