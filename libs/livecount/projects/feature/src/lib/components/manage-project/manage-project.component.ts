import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { AUX_OUTLET_NAME } from '@hcworkspace/shared/application/navigation/model';

@Component({
  selector: 'mep-estimation-manage-project',
  templateUrl: './manage-project.component.html',
  styleUrls: ['./manage-project.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageProjectComponent {
  constructor(private router: Router) {}

  onCloseManageProjectPopup() {
    //remove outlet route
    const outlets = {};
    outlets[AUX_OUTLET_NAME] = null;

    this.router.navigate([{ outlets: outlets }], { replaceUrl: true });
  }
}
