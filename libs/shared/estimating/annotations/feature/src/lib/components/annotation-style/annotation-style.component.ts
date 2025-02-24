import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';

@Component({
  selector: 'mep-annotation-style',
  templateUrl: './annotation-style.component.html',
  styleUrls: ['./annotation-style.component.scss'],
  encapsulation: ViewEncapsulation.Emulated,
  standalone: false
})
export class AnnotationStyleComponent implements OnInit {
  constructor(public annotationsFacade: AnnotationsFacade) {}

  ngOnInit(): void {}

  onSelectedAnnotationStyleChanged(styleId: string) {
    this.annotationsFacade.selectedAnnotationJobStyleChanged(styleId);
  }
}
