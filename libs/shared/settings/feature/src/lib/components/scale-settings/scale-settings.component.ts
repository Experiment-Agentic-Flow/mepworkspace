import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-scale-settings',
  templateUrl: './scale-settings.component.html',
  styleUrls: ['./scale-settings.component.scss']
})
export class ScaleSettingsComponent implements OnInit {
  isScalesLoading$: Observable<boolean>;
  scales$: Observable<any>;

  constructor(private stateService: StateService) { }

  ngOnInit(): void {
    this.stateService.loadScales();
    this.isScalesLoading$ = this.stateService.isScalesLoading$;
    this.scales$ = this.stateService.scales$;
  }

}
