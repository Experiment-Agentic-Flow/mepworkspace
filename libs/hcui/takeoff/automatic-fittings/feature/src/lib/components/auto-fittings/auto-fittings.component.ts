import { Component, OnInit } from '@angular/core';
import { StateService } from '../../application-services/state.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-auto-fittings',
  templateUrl: './auto-fittings.component.html',
  styleUrls: ['./auto-fittings.component.scss'],
})
export class AutoFittingsComponent implements OnInit {
  isAutoFittingsPreviewVisible = false;

  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.stateService.featureDevAutomaticFittingsPreview$
      .pipe(take(1))
      .subscribe(
        (featureDevAutomaticFittingsPreview) => (this.isAutoFittingsPreviewVisible = featureDevAutomaticFittingsPreview)
      );
  }
}
