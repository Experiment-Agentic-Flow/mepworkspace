import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-nothing-to-search-for',
  templateUrl: './nothing-to-search-for.component.html',
  styleUrls: ['./nothing-to-search-for.component.scss'],
})
export class NothingToSearchForComponent implements OnInit {
  @Input() title: string;
  @Input() message: string;
  @Input() imagePath: string;

  constructor() {}

  ngOnInit() {}
}
