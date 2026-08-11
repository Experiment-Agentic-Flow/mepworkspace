import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-home-breadcrumb',
  templateUrl: './home-breadcrumb.component.html',
  styleUrl: './home-breadcrumb.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HomeBreadcrumbComponent {
  @Input() isHideCategoriesBtnAvailable?: boolean = true;

  constructor(private readonly router: Router) {}

  navigateToHomePage() {
    this.router.navigate(['/homepage']);
  }
}
