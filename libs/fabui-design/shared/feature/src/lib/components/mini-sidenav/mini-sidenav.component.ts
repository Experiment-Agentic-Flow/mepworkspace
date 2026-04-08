import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  children?: NavItem[];
}

@Component({
  selector: 'fabui-mini-sidenav',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './mini-sidenav.component.html',
  styleUrls: ['./mini-sidenav.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MiniSidenavComponent {
  navItems = input.required<NavItem[]>();
  activeSection = input.required<string>();
  activeSectionChange = output<string>();
  initialExpandedMenus = input<string[]>([]);

  expandedMenus = signal<Set<string>>(new Set());

  constructor() {
    effect(() => {
      const initial = this.initialExpandedMenus();
      if (initial.length > 0) {
        this.expandedMenus.set(new Set(initial));
      }
    });
  }

  isMenuExpanded = computed(() => {
    const expanded = this.expandedMenus();
    return (menuId: string) => expanded.has(menuId);
  });

  toggleMenu(menuId: string): void {
    const expanded = new Set(this.expandedMenus());
    if (expanded.has(menuId)) {
      expanded.delete(menuId);
    } else {
      expanded.add(menuId);
    }
    this.expandedMenus.set(expanded);
  }

  setActiveSection(sectionId: string): void {
    this.activeSectionChange.emit(sectionId);
  }
}
