import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ComponentRef,
  createComponent,
  EnvironmentInjector,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  Output,
  QueryList,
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

  /**
   * Dynamically load custom components into their containers
   */
  private loadCustomComponents(): void {
    let containerIndex = 0;

    this.menuOptions.forEach((menuOption) => {
      if (menuOption.customComponent && !menuOption.isSeparator) {
        const viewContainerRef = this.customComponentContainers.get(containerIndex);

        if (viewContainerRef) {
          try {
            const componentRef = createComponent(menuOption.customComponent, {
              environmentInjector: this.environmentInjector,
            });

            // Set inputs
            if (menuOption.customComponentInputs) {
              Object.entries(menuOption.customComponentInputs).forEach(([key, value]) => {
                componentRef.setInput(key, value);
              });
            }

            // Subscribe to outputs
            if (menuOption.customComponentOutputs) {
              Object.entries(menuOption.customComponentOutputs).forEach(([key, handler]) => {
                const output = componentRef.instance[key];
                if (output?.subscribe) {
                  output.pipe(takeUntilDestroyed()).subscribe((value: any) => {
                    handler(value);
                    // Emit menuItemClicked to trigger menu closure when custom component emits
                    this.menuItemClicked.emit({ action: menuOption.action });
                  });
                }
              });
            }

            viewContainerRef.insert(componentRef.hostView);
            this.componentRefs.push(componentRef);
          } catch (error) {
            console.error('Failed to load custom context menu component:', error);
          }
        }

        containerIndex++;
      }

      // Load custom components in submenu items
      if (menuOption.items && menuOption.items.length > 0) {
        menuOption.items.forEach((submenuOption) => {
          if (submenuOption.customComponent && !submenuOption.isSeparator) {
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
                      output.pipe(takeUntilDestroyed()).subscribe((value: any) => {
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
