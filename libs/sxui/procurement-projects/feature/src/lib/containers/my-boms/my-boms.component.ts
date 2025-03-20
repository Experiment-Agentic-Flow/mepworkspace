import { Component, OnInit } from '@angular/core';
import { ProjectsFacade } from "@hcworkspace/shared/platform/projects/data-access";

@Component({
  templateUrl: './my-boms.component.html',
  styleUrls: ['./my-boms.component.scss'],
  standalone: false
})
export class MyBomsComponent implements OnInit {

  constructor(private projectsFacade: ProjectsFacade) {
  }

  ngOnInit() {
    this.projectsFacade.resetSelectedProject();
  }
}
