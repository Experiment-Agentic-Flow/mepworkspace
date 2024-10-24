import { Component, OnInit } from '@angular/core';
import { PAGE_MODE_FORM, PAGE_MODE_SUCCESS, PageMode } from '@hcworkspace/vendorweb3d/request-license/model';

@Component({
  selector: 'mep-request-license',
  templateUrl: './request-license.component.html',
  styleUrls: ['./request-license.component.scss'],
})
export class RequestLicenseComponent implements OnInit {
  pageMode: PageMode = PAGE_MODE_FORM;
  constructor() {}

  ngOnInit() {}

  onFormSubmit() {
    this.pageMode = PAGE_MODE_SUCCESS;
  }

  protected readonly PAGE_MODE_FORM = PAGE_MODE_FORM;
  protected readonly PAGE_MODE_SUCCESS = PAGE_MODE_SUCCESS;
}
