import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-no-data-placeholder',
  templateUrl: './no-data-placeholder.component.html',
  styleUrls: ['./no-data-placeholder.component.scss'],
})
export class NoDataPlaceholderComponent implements OnInit {
  @Input() title: string;
  @Input() message: string;
  @Input() image: string;

  ngOnInit(): void {}
}
