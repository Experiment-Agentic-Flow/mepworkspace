/*
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-infinite-scroll-list-loading-screen',
  templateUrl: './infinite-scroll-list-loading-screen.component.html',
  styleUrls: ['./infinite-scroll-list-loading-screen.component.scss']
})
export class InfiniteScrollListLoadingScreenComponent implements OnInit {
  @Input() numberofApperence: number;
  constructor() {}
  ngOnInit() {}
}
