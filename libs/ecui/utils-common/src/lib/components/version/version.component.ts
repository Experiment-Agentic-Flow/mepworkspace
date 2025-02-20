import { Component, OnInit } from '@angular/core';
import { VersionService } from '../../config/services/version.service';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'mep-version',
  templateUrl: './version.component.html',
  styleUrls: ['./version.component.css'],
  standalone: false
})
export class VersionComponent implements OnInit {

  version: any;
  environment: string;

  constructor(private versionService: VersionService ) {
    this.version =  this.versionService.versionNumber;
    this.environment = this.versionService.deployedEnvironment;
   }

  ngOnInit() {
  }

}
