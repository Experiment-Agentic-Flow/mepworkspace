
import { Component, OnInit, Output, EventEmitter, Input, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthFacade } from '@hcworkspace/persist';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-apierror',
  templateUrl: './apierror.component.html',
  styleUrls: ['./apierror.component.scss']
})
export class ApierrorComponent implements OnInit {

  constructor(private route: ActivatedRoute, private translocoService: TranslocoService, private authFacade: AuthFacade) {

  }

  logout() {
    this.authFacade.logout();
  }

  ngOnInit() {

  }
}