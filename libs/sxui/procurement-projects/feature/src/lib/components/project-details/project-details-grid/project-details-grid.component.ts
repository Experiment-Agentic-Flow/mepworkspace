import {Component, Input, OnInit} from '@angular/core';
import {ProcurementProject} from "@hcworkspace/sxui/procurement-projects/model";

@Component({
  selector: 'mep-sxui-project-details-grid',
  templateUrl: './project-details-grid.component.html',
  styleUrls: ['./project-details-grid.component.scss'],
})
export class ProjectDetailsGridComponent implements OnInit {

  @Input() projectDetails: ProcurementProject;

  showMore: boolean = true;

  constructor(
  ) {}

  ngOnInit(): void {
  }

  showMoreClick(): void {
    this.showMore = !this.showMore;
  }
}
