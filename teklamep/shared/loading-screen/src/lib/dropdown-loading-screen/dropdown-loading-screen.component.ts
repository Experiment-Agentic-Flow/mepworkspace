/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-dropdown-loading-screen',
  templateUrl: './dropdown-loading-screen.component.html',
  styleUrls: ['./dropdown-loading-screen.component.scss']
})
export class DropdownLoadingScreenComponent implements OnInit {
  @Input()
  loadingPhrase: string;

  constructor() {}

  ngOnInit() {}
}
