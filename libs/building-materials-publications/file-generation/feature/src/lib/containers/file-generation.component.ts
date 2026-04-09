import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-file-generation',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, RouterModule],
  templateUrl: './file-generation.component.html',
  styleUrl: './file-generation.component.scss',
})
export class FileGenerationComponent {}
