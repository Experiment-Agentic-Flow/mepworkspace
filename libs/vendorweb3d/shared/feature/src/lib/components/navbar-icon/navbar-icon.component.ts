import { AfterViewInit, Component, Renderer2, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'mep-navbar-icon',
  templateUrl: './navbar-icon.component.html',
  styleUrls: ['./navbar-icon.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NavbarIconComponent implements AfterViewInit {
  isActive: boolean = false;

  constructor(
    private readonly router: Router,
    private readonly renderer: Renderer2,
    private readonly el: ElementRef
  ) {}

  ngAfterViewInit() {
    this.checkActiveRoute(this.router.url);
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      this.checkActiveRoute(event.url);
    });
  }

  onNavbarIconClick(): void {
    this.router.navigate(['/support/connect-applications']);
  }

  private checkActiveRoute(url: string): void {
    this.isActive = url === '/support/connect-applications';
    this.updateClass();
  }

  private updateClass(): void {
    const navbarIcon = this.el.nativeElement.querySelector('.navbar-icon');
    if (this.isActive) {
      this.renderer.addClass(navbarIcon, 'active');
    } else {
      this.renderer.removeClass(navbarIcon, 'active');
    }
  }
}
