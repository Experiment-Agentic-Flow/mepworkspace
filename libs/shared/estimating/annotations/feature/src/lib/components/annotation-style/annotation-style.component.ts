import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-style',
  templateUrl: './annotation-style.component.html',
  styleUrls: ['./annotation-style.component.scss'],
  encapsulation: ViewEncapsulation.Emulated,
})
export class AnnotationStyleComponent implements OnInit {
  isIndustrySelectionEnabled: boolean;

  constructor(public annotationsFacade: AnnotationsFacade, private stateService: StateService) {
    this.stateService.isIndustrySelectionEnabled$.subscribe(
      (isIndustrySelectionEnabled) => (this.isIndustrySelectionEnabled = isIndustrySelectionEnabled)
    );
  }

  ngOnInit(): void {}

  onSelectedAnnotationStyleChanged(styleId: string) {
    if (this.isIndustrySelectionEnabled) {
      this.annotationsFacade.selectedAnnotationStyleChanged(styleId, StyleLevel.Job);
    } else {
      this.annotationsFacade.selectedAnnotationStyleChanged(styleId, StyleLevel.Company);
    }
  }
}
