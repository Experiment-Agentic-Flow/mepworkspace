import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-access-denied',
  templateUrl: './access-denied.component.html',
  styleUrls: ['./access-denied.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AccessDeniedComponent implements OnInit, OnDestroy {
  translocoScopeName = 'sharedError.accessDenied';
  private readonly unsubscribe = new Subject<void>();

  constructor(private activatedRoute: ActivatedRoute) {}

  ngOnInit(): void {
    this.activatedRoute.paramMap.pipe(takeUntil(this.unsubscribe)).subscribe((params) => {
      let scope = params.get('scope');
      if (scope) {
        this.translocoScopeName = scope;
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
