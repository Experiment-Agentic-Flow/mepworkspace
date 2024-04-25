/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, Input, OnInit } from '@angular/core';
import {
  IToolbeltFacade,
  TOOLBELT_FACADE_TOKEN,
} from '../../../../../../data-access/src/lib/domain/facades-models/toolbelt-facade-interface';
import { AlertType } from '../../../../../../../shared/ui/src/lib/enums/alert-types';
import { ProjectDataList } from '../../../models/project-data-info';
import { ITextButton } from 'libs/sysque/shared/ui/src/lib/components/sysque-text-button/sysque-text-button-types';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

@Component({
  selector: 'sysque-project-data',
  templateUrl: './project-data-component.html',
  styleUrls: ['./project-data-component.scss'],
})
export class ProjectDataComponent implements OnInit {
  @Input() componentTitle: string;
  public showCloseButton = true;
  public warningMessage = 'This is a warning message.';
  public shouldShowAlert = true;
  public alertType = AlertType.Warning;
  projectDataList: ProjectDataList[] = [];
  constructor(@Inject(TOOLBELT_FACADE_TOKEN) private facade: IToolbeltFacade) {}

  public ngOnInit(): void {
    this.projectDataList = [
      {
        value: 'project1',
        params: ['project1', 'project2', 'project3'],
        isPushed: true,
      },
      {
        value: 'project33',
        params: ['project11', 'project22', 'project33'],
        isPushed: false,
      },
      {
        value: 'project34',
        params: ['project12', 'project23', 'project34'],
        isPushed: false,
      },
      {
        value: 'project24',
        params: ['project14', 'project24', 'project34'],
        isPushed: true,
      },
      {
        value: 'project35',
        params: ['project15', 'project25', 'project35'],
        isPushed: false,
      },
      {
        value: 'project36',
        params: ['project16', 'project26', 'project36'],
        isPushed: false,
      },
    ];

    this.facade.showWindow();
  }

  public get addRowButtonValues(): ITextButton<void> {
    return {
      name: 'Add Row',
      width: '100%',
      isBordered: true,
      imageSrc: 'assets/img/slide_add.png',
      click: () => {
        this.onAddRowClick();
      },
    };
  }

  public onAddRowClick(): void {
    // Add row logic
    this.projectDataList.push({
      value: '',
      params: ['project1', 'project2', 'project3'],
      isPushed: false,
    });
  }

  public modifyProjectData(item: ProjectDataList): void {
    //edit project data
  }

  public deleteProjectData(projectDataItem: ProjectDataList): void {
    this.projectDataList = this.projectDataList.filter((x) => x !== projectDataItem);
  }
}
