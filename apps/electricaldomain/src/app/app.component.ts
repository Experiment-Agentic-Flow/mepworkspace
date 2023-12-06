import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { accessTokenConstant } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  title = 'electricaldomain';
  
  constructor(private route: ActivatedRoute, private mepAuthenticateFacade: MepAuthenticateFacade) {
 }

  ngOnInit(): void {
    this.route.queryParams.subscribe(qp => {
      let accessToken = qp[accessTokenConstant];
      if (accessToken != null && accessToken != ""){
        localStorage.setItem(accessTokenConstant, accessToken);
      }
    });
  }
}
