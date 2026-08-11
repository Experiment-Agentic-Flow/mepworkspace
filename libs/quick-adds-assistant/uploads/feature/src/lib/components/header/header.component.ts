import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HeaderComponent {}
