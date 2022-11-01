import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-custom-bread',
  templateUrl: './custom-bread.component.html',
  styleUrls: ['./custom-bread.component.scss'],
})
export class CustomBreadComponent implements OnInit, OnDestroy {
  constructor(private translocoService: TranslocoService) {}

  @Input() breadCrumbs: any;

  ngOnInit(): void {
    if (this.breadCrumbs != null && this.breadCrumbs.length > 0) {
      const projectsText = this.translocoService.translate('leftNavigation.projects');
      this.breadCrumbs[0].name = projectsText;
    }
  }

  ngOnDestroy(): void {}
}
