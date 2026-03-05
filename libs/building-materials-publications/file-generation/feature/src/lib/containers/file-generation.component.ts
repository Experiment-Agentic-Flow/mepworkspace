import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-file-generation',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  templateUrl: './file-generation.component.html',
  styleUrl: './file-generation.component.scss',
})
export class FileGenerationComponent {}
