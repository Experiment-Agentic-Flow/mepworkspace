import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-infographic',
  templateUrl: './mep-infographic.component.html',
  styleUrls: ['./mep-infographic.component.scss'],
})
export class MepInfographicComponent implements OnInit {
  @Input() title: string;
  @Input() message: string;
  @Input() imageSrc: string;
  @Input() imageHeight: string;
  @Input() imageWidth: string;
  @Input() imageStroke: string;
  @Input() imageStrokeWidth: string;
  @Input() imageFill: string;

  constructor() {}

  ngOnInit(): void {}
}
