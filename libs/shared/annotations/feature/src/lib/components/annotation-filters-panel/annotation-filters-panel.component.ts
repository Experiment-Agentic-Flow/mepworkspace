import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-annotation-filters-panel',
  templateUrl: './annotation-filters-panel.component.html',
  styleUrls: ['./annotation-filters-panel.component.scss']
})
export class AnnotationFiltersPanelComponent implements OnInit {

  
  @Input() users = [];  
  annotationTypes: { name: any; value: string; }[];

  constructor(    
    private translocoService: TranslocoService) {    
  }

  ngOnInit(): void {
    this.annotationTypes = [
      { name: this.translocoService.translate('sharedAnnotations.filters.nonTakeoff'), value: '' },
      { name: this.translocoService.translate('sharedAnnotations.filters.linked'), value: '' },
      { name: this.translocoService.translate('sharedAnnotations.filters.unlinked'), value: '' }
    ]
  }

  onCheckboxChange(e) {}

}
