import { Component, ContentChild, Input, OnInit, TemplateRef } from '@angular/core';

@Component({
  selector: 'mep-infographic',
  templateUrl: './mep-infographic.component.html',
  styleUrls: ['./mep-infographic.component.scss'],
  standalone: false,
})
export class MepInfographicComponent implements OnInit {
  @ContentChild('buttonTemplate') public buttonTemplate: TemplateRef<any>;
  @Input() title: string;
  @Input() message: string;
  @Input() imageSrc: string;
  @Input() buttonText?: string;
  @Input() buttonAction?: () => void;
  @Input() imageHeight: string;
  @Input() imageWidth: string;
  @Input() imageStroke: string;
  @Input() imageStrokeWidth: string;
  @Input() imageFill: string;

  constructor() {}

  ngOnInit(): void {}
}
