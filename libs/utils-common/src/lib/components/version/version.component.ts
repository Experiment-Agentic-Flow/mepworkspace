import { Component, OnInit, Inject } from '@angular/core';
import { UtilsConfigService } from '../../config/services/utils-config.service';
import { UtilsConfig } from '../../config/models/UtilsConfig';

@Component({
  selector: 'mep-version',
  templateUrl: './version.component.html',
  styleUrls: ['./version.component.css']
})
export class VersionComponent implements OnInit {

  version: string;
  environment: string;


  constructor(@Inject(UtilsConfigService) public env: UtilsConfig) {
    this.version = env.version;
    this.environment = env.environment;
   }

  ngOnInit() {
  }

}
