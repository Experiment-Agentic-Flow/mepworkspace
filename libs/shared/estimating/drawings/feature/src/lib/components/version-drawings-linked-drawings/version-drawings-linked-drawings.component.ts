import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { DxListModule } from 'devextreme-angular';

@Component({
  selector: 'mep-version-drawings-linked-drawings',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    DxListModule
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


  @Input() selectedLinkedDrawings: LinkedDrawingItem[] = [];

  constructor(private translocoService: TranslocoService) { }




}
