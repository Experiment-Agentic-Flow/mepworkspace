import { Component, input, output, signal, computed, effect, CUSTOM_ELEMENTS_SCHEMA, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  children?: NavItem[];
}

@Component({
  selector: 'fabui-settings-layout',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './settings-layout.component.html',
  styleUrls: ['./settings-layout.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class SettingsLayoutComponent {
  // Navigation configuration
  navItems = input.required<NavItem[]>();
  
  // Active section
  activeSection = input.required<string>();
  
  // Event emitted when section changes
  activeSectionChange = output<string>();
  
  // Initial expanded menus (optional)
  initialExpandedMenus = input<string[]>([]);
  
  // Expanded menus state
  expandedMenus = signal<Set<string>>(new Set());
  
  constructor() {
    // Initialize expanded menus from input
    effect(() => {
      const initial = this.initialExpandedMenus();
      if (initial.length > 0) {
        this.expandedMenus.set(new Set(initial));
      }
    });
  }
  
  // Computed: Check if a menu is expanded
  isMenuExpanded = computed(() => {
    const expanded = this.expandedMenus();
    return (menuId: string) => expanded.has(menuId);
  });
  
  // Toggle menu expansion
  toggleMenu(menuId: string): void {
    const expanded = new Set(this.expandedMenus());
    if (expanded.has(menuId)) {
      expanded.delete(menuId);
    } else {
      expanded.add(menuId);
    }
    this.expandedMenus.set(expanded);
  }
  
  // Set active section
  setActiveSection(sectionId: string): void {
    this.activeSectionChange.emit(sectionId);
  }
}

