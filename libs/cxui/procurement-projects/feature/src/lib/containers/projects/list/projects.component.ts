import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';

@Component({
  selector: 'mep-cxui-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  constructor(private projectsFacade: CxuiProjectsFacade, private router: Router) { }

  ngOnInit(): void { }

  onChildGridRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/projects/${e.data.id}`);
  };
}
