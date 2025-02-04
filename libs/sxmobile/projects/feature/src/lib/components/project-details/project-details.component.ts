import { Component, Input, OnInit } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';
import { PopupControlService, PopupTypes } from '@hcworkspace/sxmobile/shared/feature';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-project-details',
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.scss',
})
export class ProjectDetailsComponent implements OnInit {
  @Input() project: ProcurementProject;
  @Input() displaySearchInput: boolean;
  popupVisible$: Observable<boolean>;

  constructor(
    private router: Router,
    private popupControlService: PopupControlService
  ) {}

  ngOnInit(): void {
    this.popupVisible$ = this.popupControlService.showProjectPopup;
  }

  navigateBack(): void {
    this.router.navigate(['..']);
  }

  openProjectPopup(): void {
    this.popupControlService.switchPopup(true, PopupTypes.Default);
  }
}
