import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-infographic',
  templateUrl: './mep-infographic.component.html',
  styleUrls: ['./mep-infographic.component.scss']
})
export class MepInfographicComponent implements OnInit {

  @Input() title: string;
  @Input() message: string;
  @Input() image: string;
  constructor() { }

  ngOnInit(): void {
  }

}
