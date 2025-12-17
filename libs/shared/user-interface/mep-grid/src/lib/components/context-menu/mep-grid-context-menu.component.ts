import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ComponentRef,
  createComponent,
  DestroyRef,
  EnvironmentInjector,
  EventEmitter,
  HostListener,
  inject,
  Input,
  OnDestroy,
  Output,
  QueryList,
  Renderer2,
  ViewChildren,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MepGridContextMenu } from '../../models/mep-grid-context-menu';

@Component({
  selector: 'mep-grid-context-menu',
  templateUrl: './mep-grid-context-menu.component.html',
  styleUrls: ['./mep-grid-context-menu.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class MepGridContextMenuComponent<T> implements AfterViewInit, OnDestroy {
  @Input() menuOptions: MepGridContextMenu<T>[] = [];
  @Output() menuItemClicked = new EventEmitter<{ action: T }>();

  @ViewChildren('customComponentContainer', { read: ViewContainerRef })
  customComponentContainers!: QueryList<ViewContainerRef>;

  private componentRefs: ComponentRef<any>[] = [];
  private environmentInjector = inject(EnvironmentInjector);
  private destroyRef = inject(DestroyRef);
  private renderer = inject(Renderer2);
  private openSubmenuId: string | null = null;

  ngAfterViewInit(): void {
    this.loadCustomComponents();
  }

  onMenuItemClicked(action: T): void {
    this.menuItemClicked.emit({ action });
  }

  onParentMenuItemClicked(event: Event, menuItem: MepGridContextMenu<T>): void {
    // Prevent event propagation to stop the menu from closing
    // when clicking on items with children
    if (menuItem.items && menuItem.items.length > 0) {
      event.stopPropagation();
    }
  }

  onCustomComponentContainerClicked(event: Event): void {
    // Prevent event propagation to stop the menu from closing
    // when interacting with custom components
    // The menu will only close if the custom component emits an output
    event.stopPropagation();
  }

  onParentMenuHover(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const submenuParent = target.closest('li.has-submenu') as HTMLElement | null;
    if (!submenuParent) return;

    const submenu = submenuParent.querySelector('.submenu') as HTMLElement | null;
    if (!submenu) return;

    this.setSubmenuOpen(submenuParent);
    requestAnimationFrame(() => {
      this.positionSubmenu(submenuParent, submenu);
    });
  }

  isSubmenuOpen(menuId: string): boolean {
    return this.openSubmenuId === menuId;
  }

  private setSubmenuOpen(parent: HTMLElement): void {
    const container = parent.closest('.context-menu-container');
    if (!container) return;

    const openItems = container.querySelectorAll('li.has-submenu.submenu-open');
    openItems.forEach((el) => this.renderer.removeClass(el, 'submenu-open'));

    this.renderer.addClass(parent, 'submenu-open');

    const anchor = parent.querySelector('a');
    this.openSubmenuId = anchor?.id || null;
  }

  private positionSubmenu(parentElement: HTMLElement, submenuElement: HTMLElement): void {
    // Get measurements
    const parentRect = parentElement.getBoundingClientRect();
    const submenuRect = submenuElement.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    // Calculate space available vertically
    const spaceBelow = viewportHeight - parentRect.top;
    const spaceAbove = parentRect.bottom;

    // Calculate space available horizontally
    const spaceToRight = viewportWidth - parentRect.right;
    const spaceToLeft = parentRect.left;

    // Reset positioning
    this.renderer.removeStyle(submenuElement, 'top');
    this.renderer.removeStyle(submenuElement, 'bottom');
    this.renderer.removeStyle(submenuElement, 'left');
    this.renderer.removeStyle(submenuElement, 'right');

    // Vertical positioning: Check if submenu would overflow bottom of viewport
    if (submenuRect.height > spaceBelow && spaceAbove > spaceBelow) {
      // Position from bottom instead of top
      this.renderer.setStyle(submenuElement, 'top', 'auto');
      this.renderer.setStyle(submenuElement, 'bottom', '0');
    } else {
      // Default position from top
      this.renderer.setStyle(submenuElement, 'top', '0');
      this.renderer.setStyle(submenuElement, 'bottom', 'auto');
    }

    // Horizontal positioning: Check if submenu would overflow right edge of viewport
    if (submenuRect.width > spaceToRight && spaceToLeft > spaceToRight) {
      // Position to the left of parent instead of right
      this.renderer.setStyle(submenuElement, 'left', 'auto');
      this.renderer.setStyle(submenuElement, 'right', '100%');
    } else {
      // Default position to the right
      this.renderer.setStyle(submenuElement, 'left', '100%');
      this.renderer.setStyle(submenuElement, 'right', 'auto');
    }
  }

  /**
   * Dynamically load custom components into their containers.
   * Note: Only custom components are supported as submenu items.
   */
  private loadCustomComponents(): void {
    let containerIndex = 0;

    this.menuOptions.forEach((menuOption) => {
      // Load custom components in submenu items only
      if (menuOption.items && menuOption.items.length > 0) {
        menuOption.items.forEach((submenuOption) => {
          if (submenuOption.customComponent) {
            const viewContainerRef = this.customComponentContainers.get(containerIndex);

            if (viewContainerRef) {
              try {
                const componentRef = createComponent(submenuOption.customComponent, {
                  environmentInjector: this.environmentInjector,
                });

                // Set inputs
                if (submenuOption.customComponentInputs) {
                  Object.entries(submenuOption.customComponentInputs).forEach(([key, value]) => {
                    componentRef.setInput(key, value);
                  });
                }

                // Subscribe to outputs
                if (submenuOption.customComponentOutputs) {
                  Object.entries(submenuOption.customComponentOutputs).forEach(([key, handler]) => {
                    const output = componentRef.instance[key];
                    if (output?.subscribe) {
                      output.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((value: any) => {
                        handler(value);
                        // Emit menuItemClicked to trigger menu closure when custom component emits
                        this.menuItemClicked.emit({ action: submenuOption.action });
                      });
                    }
                  });
                }

                viewContainerRef.insert(componentRef.hostView);
                this.componentRefs.push(componentRef);
              } catch (error) {
                console.error('Failed to load custom context menu component in submenu:', error);
              }
            }

            containerIndex++;
          }
        });
      }
    });
  }

  ngOnDestroy(): void {
    this.componentRefs.forEach((ref) => ref.destroy());
  }
}
