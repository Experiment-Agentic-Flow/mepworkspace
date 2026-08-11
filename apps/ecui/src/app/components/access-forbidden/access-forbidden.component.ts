import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UtilityService } from '../../services/Utility.Service';

@Component({
  selector: 'twineworkspace-access-forbidden',
  templateUrl: './access-forbidden.component.html',
  styleUrls: ['./access-forbidden.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccessForbiddenComponent implements OnInit {
  constructor(private utilityService: UtilityService) {}

  ngOnInit() {
    //Automatic logout after 3 secs
    setTimeout(() => {
      this.utilityService.setSignOut(true);
    }, 3 * 1000);
  }
}
