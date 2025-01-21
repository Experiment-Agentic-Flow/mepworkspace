import { Component, Input } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.scss',
  animations: [
    trigger('fadeInOut', [
      transition(':enter', [style({ opacity: 0 }), animate('300ms 300ms', style({ opacity: 1 }))]),
      transition(':leave', [animate('300ms 300ms', style({ opacity: 0 }))]),
    ]),
  ],
})
export class ProjectDetailsComponent {
  @Input() project: ProcurementProject;
  @Input() displaySearchInput: boolean;

  constructor(private router: Router) {}

  navigateBack(): void {
    this.router.navigate(['..']);
  }
}
