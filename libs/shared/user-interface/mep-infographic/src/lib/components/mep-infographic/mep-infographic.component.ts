import { Component, ContentChild, Input, TemplateRef, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-infographic',
  templateUrl: './mep-infographic.component.html',
  styleUrls: ['./mep-infographic.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class MepInfographicComponent {
  @ContentChild('buttonTemplate') public buttonTemplate: TemplateRef<any>;
  @Input() title: string;
  @Input() message: string;
  @Input() messageTemplate?: TemplateRef<any>;
  @Input() imageSrc: string;
  @Input() buttonText?: string;
  @Input() buttonAction?: () => void;
  @Input() imageHeight: string;
  @Input() imageWidth: string;
  @Input() imageStroke: string;
  @Input() imageStrokeWidth: string;
  @Input() imageFill: string;
}
