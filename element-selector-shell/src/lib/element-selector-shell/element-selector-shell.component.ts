import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-element-selector-shell',
  templateUrl: './element-selector-shell.component.html',
  styleUrls: ['./element-selector-shell.component.scss']
})
export class ElementSelectorShellComponent implements OnInit {
  primaryButtonTextName = 'Place';
  secondaryButtonTextName = 'Cancel';

  @Input() testThis : boolean;
  constructor() {}

  ngOnInit() {}
}
