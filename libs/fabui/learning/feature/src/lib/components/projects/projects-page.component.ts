import { Component, OnInit } from '@angular/core';
import { ProjectsComponent } from './projects.component';

/**
 * Projects page wrapper component for routing
 */
@Component({
  selector: 'fabui-projects-page',
  standalone: true,
  imports: [ProjectsComponent],
  template: `<fabui-projects></fabui-projects>`,
})
export class ProjectsPageComponent implements OnInit {
  ngOnInit(): void {
    // console.log('🎯 [ProjectsPageComponent] LOADED - This is the wrapper component');
  }
}

