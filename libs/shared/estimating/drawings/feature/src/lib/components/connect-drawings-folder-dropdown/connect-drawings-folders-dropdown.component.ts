import { Component, OnInit, ViewChild } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem, DrawingsSelection } from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';

@Component({
  selector: 'mep-connect-drawings-folders-dropdown',
  templateUrl: './connect-drawings-folders-dropdown.component.html',
  styleUrls: ['./connect-drawings-folders-dropdown.component.scss'],
  standalone: false
})
export class ConnectDrawingsDropdownFoldersComponent implements OnInit {
  @ViewChild(DxDropDownBoxComponent, { static: false }) dropDownBox: DxDropDownBoxComponent;

  activeDrawingsFilesAndFolders$: Observable<ConnectFileOrFolderItem[]>;
  currentDrawingsSelection$: Observable<DrawingsSelection>;

  constructor(
    private drawingsFacade: DrawingsFacade,  
    private projectsApi: ProjectsApi
  ) {}

  ngOnInit(): void {
    this.projectsApi.getFilesAndFolders();
    this.activeDrawingsFilesAndFolders$ = this.drawingsFacade.activeDrawingsFilesAndFolders$;
    this.currentDrawingsSelection$ = this.drawingsFacade.currentDrawingsSelection$;
  }

  closeDropdown() {
    this.dropDownBox.instance.close();
  }
}
