import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoDirective, TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-file-processing',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, TranslocoDirective],
  templateUrl: './file-processing.component.html',
  styleUrl: './file-processing.component.scss',
})
export class FileProcessingComponent {}
