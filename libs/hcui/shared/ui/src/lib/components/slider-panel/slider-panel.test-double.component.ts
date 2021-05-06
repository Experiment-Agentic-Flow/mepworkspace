import { Component, ContentChildren, forwardRef, QueryList, TemplateRef } from "@angular/core";
import { SliderPanelComponent } from "./slider-panel.component";
import { MockComponent } from 'ng-mocks';

@Component({
    selector: 'mep-slider-panel',
    template: ` <ng-container>
      <ng-template
        *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
        [ngTemplateOutlet]="contentTemplateRef"
      ></ng-template>
    </ng-container>`,
    providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelTestDoubleComponent) }],
  })
  export class SliderPanelTestDoubleComponent extends MockComponent(SliderPanelComponent) {
    @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
  }