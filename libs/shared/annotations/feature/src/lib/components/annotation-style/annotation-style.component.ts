import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { StateService } from '../../application-services/state.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-annotation-style',
  templateUrl: './annotation-style.component.html',
  styleUrls: ['./annotation-style.component.scss'],
  encapsulation: ViewEncapsulation.Emulated
})
export class AnnotationStyleComponent implements OnInit {

  enableStyles$: Observable<Boolean>;

  constructor(
      private stateService: StateService,
      public annotationsFacade: AnnotationsFacade
  ){
    this.enableStyles$ = stateService.featureStyles$;
  }

  ngOnInit(): void{
  }

  onSelectedAnnotationStyleChanged(styleId: string){
    this.stateService.setActiveStyle(styleId);
    this.annotationsFacade.selectedAnnotationStyleChanged(styleId);
  }
}
