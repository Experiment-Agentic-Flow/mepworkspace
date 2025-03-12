import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { accessTokenConstant, externalAuthenticationConstant } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false
})
export class AppComponent {
  title = 'electricaldomain';
  
  constructor() {
 }

  ngOnInit(): void {
  }
}
