import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { overrideTranslations, scopeLoader, scopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-xng-breadcrumb-template',
  templateUrl: './xng-breadcrumb-template.component.html',
  styleUrls: ['./xng-breadcrumb-template.component.scss'],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useValue: {
        scope: scopeName,
        loader: scopeLoader,
      },
      multi: true,
    },
  ],
})
export class XngBreadcrumbTemplateComponent {
  constructor(private router: Router) {}

  @Input() breadCrumbs: any;

  breadcrumbNavigateTo(url: string) {
    this.router.navigate([url]);
  }

  static overrideTranslations(translation: any) {
    overrideTranslations(translation);
  }
}
