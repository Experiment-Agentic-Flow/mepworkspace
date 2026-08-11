import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ConnectFileOrFolderItem, DrawingsSelection } from '@hcworkspace/shared/estimating/drawings/model';
import { DxDropDownBoxComponent, DxDropDownBoxModule, DxTextBoxModule } from 'devextreme-angular';
import { Observable } from 'rxjs';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { TranslocoDirective } from '@jsverse/transloco';
import { DrawingFolderOptionsComponent } from '../drawings-folder-options/drawings-folder-options.component';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'mep-connect-drawings-folders-dropdown',
  imports: [DxDropDownBoxModule, DxTextBoxModule, TranslocoDirective, DrawingFolderOptionsComponent, AsyncPipe],
  templateUrl: './connect-drawings-folders-dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./connect-drawings-folders-dropdown.component.scss'],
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
