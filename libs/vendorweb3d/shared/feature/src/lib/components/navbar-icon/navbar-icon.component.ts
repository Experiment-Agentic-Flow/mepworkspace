import { AfterViewInit, Component, ElementRef, OnInit, Renderer2 } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'mep-navbar-icon',
  templateUrl: './navbar-icon.component.html',
  styleUrl: './navbar-icon.component.scss',
})
export class NavbarIconComponent implements OnInit, AfterViewInit {
  isActive: boolean = false;

  constructor(
    private router: Router,
    private renderer: Renderer2,
    private el: ElementRef
  ) {}

  ngOnInit() {
    this.isActive = this.router.url === '/support/connect-applications';
    this.updateClass();
  }

  ngAfterViewInit() {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      this.isActive = event.url === '/support/connect-applications';
      this.updateClass();
    });
  }

  onNavbarIconCLick(): void {
    this.router.navigate(['/support/connect-applications']);
  }

  updateClass(): void {
    const navbarIcon = this.el.nativeElement.querySelector('.navbar-icon');
    if (this.isActive) {
      this.renderer.addClass(navbarIcon, 'active');
    } else {
      this.renderer.removeClass(navbarIcon, 'active');
    }
  }
}
