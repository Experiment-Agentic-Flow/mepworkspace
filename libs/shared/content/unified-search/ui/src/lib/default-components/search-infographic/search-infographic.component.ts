import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-search-infographic',
  templateUrl: './search-infographic.component.html',
  styleUrls: ['./search-infographic.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SearchInfographicComponent implements OnInit {
  @Input() title: string;
  @Input() message: string;
  @Input() imagePath: string;

  constructor() {}

  ngOnInit() {}
}
