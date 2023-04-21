import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'viconext';
  constructor() {}
  ngOnInit() {}
  ngOnDestroy(): void {}
}
