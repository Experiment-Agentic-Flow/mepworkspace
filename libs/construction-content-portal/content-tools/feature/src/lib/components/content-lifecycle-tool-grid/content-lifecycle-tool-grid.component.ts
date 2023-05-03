import { Component, OnInit } from '@angular/core';
import contentLifecycleMockData from '../../assets/json/content-lifecycle-tool.json';
import { ContentLifecycleTool } from '@hcworkspace/construction-content-portal/content-tools/model';

@Component({
  selector: 'mep-content-lifecycle-tool-grid',
  templateUrl: './content-lifecycle-tool-grid.component.html',
  styleUrls: ['./content-lifecycle-tool-grid.component.scss']
})
export class ContentLifecycleToolGridComponent implements OnInit {

  readonly translationBaseSelector = 'contentTools';
  public contentLifecycleDataSource: ContentLifecycleTool[];

  constructor() { }

  ngOnInit(): void {
    this.contentLifecycleDataSource = contentLifecycleMockData;
  }

}
