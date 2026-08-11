import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { take } from 'rxjs';

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RedirectComponent {
  public window = window;

  constructor(activatedRoute: ActivatedRoute) {
    activatedRoute.params.pipe(take(1)).subscribe((params) => {
      if (params.externalUrl) {
        this.window.location.href = params.externalUrl;
      }
    });
  }
}
