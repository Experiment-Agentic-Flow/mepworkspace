import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { featureScopeFactory } from '../../transloco.scope';

@Component({
  selector: 'mep-version-drawings-linked-drawings',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './version-drawings-linked-drawings.component.html',
  styleUrl: './version-drawings-linked-drawings.component.scss',
})
export class VersionDrawingsLinkedDrawingsComponent {
  constructor(private translocoService: TranslocoService) { }
}
