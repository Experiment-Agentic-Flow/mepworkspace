import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-cxui-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit {

  constructor(private projectsFacade: ProjectsFacade,private router: Router) { }

  ngOnInit(): void {
  }

  onChildGridRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/projects/${e.data.id}`);
  };
}
