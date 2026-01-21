import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ComponentRef,
  createComponent,
  DestroyRef,
  EnvironmentInjector,
  EventEmitter,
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
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly renderer = inject(Renderer2);
  private openSubmenuId: string | null = null;

  ngAfterViewInit(): void {
    this.loadCustomComponents();
  }

  ngOnDestroy(): void {
    this.componentRefs.forEach((ref) => ref.destroy());
  }

  onMenuItemClicked(action: T): void {
    this.menuItemClicked.emit({ action });
  }

  onParentMenuItemClicked(event: Event, menuItem: MepGridContextMenu<T>): void {
    const hasChildren = menuItem.items?.length > 0;
    if (hasChildren) {
      event.stopPropagation();
    }
  }

  onCustomComponentContainerClicked(event: Event): void {
    event.stopPropagation();
  }

  onParentMenuHover(event: MouseEvent): void {
    const submenuElements = this.findSubmenuElements(event);
    if (!submenuElements) {
      return;
    }

    const { submenuParent, submenu } = submenuElements;
    this.openSubmenu(submenuParent, submenu);
  }

  isSubmenuOpen(menuId: string): boolean {
    return this.openSubmenuId === menuId;
  }

  private findSubmenuElements(event: MouseEvent): { submenuParent: HTMLElement; submenu: HTMLElement } | null {
    const target = event.currentTarget as HTMLElement;
    const submenuParent = target.closest('li.has-submenu') as HTMLElement | null;

    if (!submenuParent) {
      return null;
    }

    const submenu = submenuParent.querySelector('.submenu') as HTMLElement | null;
    if (!submenu) {
      return null;
    }

    return { submenuParent, submenu };
  }

  private openSubmenu(submenuParent: HTMLElement, submenu: HTMLElement): void {
    this.setSubmenuOpen(submenuParent);
    requestAnimationFrame(() => {
      this.positionSubmenu(submenuParent, submenu);
    });
  }

  private setSubmenuOpen(parent: HTMLElement): void {
    const container = parent.closest('.context-menu-container');
    if (!container) {
      return;
    }

    this.closeAllSubmenus(container);
    this.activateSubmenu(parent);
  }

  private closeAllSubmenus(container: Element): void {
    const openItems = container.querySelectorAll('li.has-submenu.submenu-open');
    openItems.forEach((element) => this.renderer.removeClass(element, 'submenu-open'));
  }

  private activateSubmenu(parent: HTMLElement): void {
    this.renderer.addClass(parent, 'submenu-open');

    const anchor = parent.querySelector('a');
    this.openSubmenuId = anchor?.id || null;
  }

  private positionSubmenu(parentElement: HTMLElement, submenuElement: HTMLElement): void {
    const measurements = this.getSubmenuMeasurements(parentElement, submenuElement);
    this.resetSubmenuPosition(submenuElement);
    this.setVerticalPosition(submenuElement, measurements);
    this.setHorizontalPosition(submenuElement, measurements);
  }

  private getSubmenuMeasurements(parentElement: HTMLElement, submenuElement: HTMLElement) {
    const parentRect = parentElement.getBoundingClientRect();
    const submenuRect = submenuElement.getBoundingClientRect();

    return {
      submenuHeight: submenuRect.height,
      submenuWidth: submenuRect.width,
      spaceBelow: window.innerHeight - parentRect.top,
      spaceAbove: parentRect.bottom,
      spaceToRight: window.innerWidth - parentRect.right,
      spaceToLeft: parentRect.left,
    };
  }

  private resetSubmenuPosition(submenuElement: HTMLElement): void {
    const positions = ['top', 'bottom', 'left', 'right'];
    positions.forEach((position) => this.renderer.removeStyle(submenuElement, position));
  }

  private setVerticalPosition(
    submenuElement: HTMLElement,
    measurements: ReturnType<typeof this.getSubmenuMeasurements>
  ): void {
    const shouldPositionFromBottom = this.shouldPositionFromBottom(measurements);

    const [topValue, bottomValue] = shouldPositionFromBottom ? ['auto', '0'] : ['0', 'auto'];

    this.renderer.setStyle(submenuElement, 'top', topValue);
    this.renderer.setStyle(submenuElement, 'bottom', bottomValue);
  }

  private shouldPositionFromBottom(measurements: ReturnType<typeof this.getSubmenuMeasurements>): boolean {
    const overflowsBelow = measurements.submenuHeight > measurements.spaceBelow;
    const moreSpaceAbove = measurements.spaceAbove > measurements.spaceBelow;
    return overflowsBelow && moreSpaceAbove;
  }

  private setHorizontalPosition(
    submenuElement: HTMLElement,
    measurements: ReturnType<typeof this.getSubmenuMeasurements>
  ): void {
    const shouldPositionToLeft = this.shouldPositionToLeft(measurements);

    const [leftValue, rightValue] = shouldPositionToLeft ? ['auto', '100%'] : ['100%', 'auto'];

    this.renderer.setStyle(submenuElement, 'left', leftValue);
    this.renderer.setStyle(submenuElement, 'right', rightValue);
  }

  private shouldPositionToLeft(measurements: ReturnType<typeof this.getSubmenuMeasurements>): boolean {
    const overflowsRight = measurements.submenuWidth > measurements.spaceToRight;
    const moreSpaceLeft = measurements.spaceToLeft > measurements.spaceToRight;
    return overflowsRight && moreSpaceLeft;
  }

  /**
   * Dynamically load custom components into their containers.
   * Note: Only custom components are supported as submenu items.
   */
  private loadCustomComponents(): void {
    if (!this.menuOptions) {
      return;
    }

    let containerIndex = 0;

    this.menuOptions.forEach((menuOption) => {
      const submenuItems = this.getSubmenuItems(menuOption);
      containerIndex = this.processSubmenuItems(submenuItems, containerIndex);
    });
  }

  private getSubmenuItems(menuOption: MepGridContextMenu<T>): MepGridContextMenu<T>[] {
    const hasSubmenuItems = menuOption.items?.length > 0;
    return hasSubmenuItems ? menuOption.items : [];
  }

  private processSubmenuItems(submenuItems: MepGridContextMenu<T>[], startIndex: number): number {
    let containerIndex = startIndex;

    submenuItems.forEach((submenuOption) => {
      if (!submenuOption.customComponent) {
        return;
      }

      const loaded = this.loadCustomComponent(submenuOption, containerIndex);
      if (loaded) {
        containerIndex++;
      }
    });

    return containerIndex;
  }

  private loadCustomComponent(submenuOption: MepGridContextMenu<T>, containerIndex: number): boolean {
    const viewContainerRef = this.customComponentContainers.get(containerIndex);
    if (!viewContainerRef) {
      console.warn(`ViewContainerRef not found at index ${containerIndex}`);
      return false;
    }

    try {
      const componentRef = this.createCustomComponent(submenuOption);
      this.configureCustomComponent(componentRef, submenuOption);
      viewContainerRef.insert(componentRef.hostView);
      this.componentRefs.push(componentRef);
      return true;
    } catch (error) {
      console.error('Failed to load custom context menu component in submenu:', error);
      return false;
    }
  }

  private createCustomComponent(submenuOption: MepGridContextMenu<T>): ComponentRef<any> {
    return createComponent(submenuOption.customComponent!, {
      environmentInjector: this.environmentInjector,
    });
  }

  private configureCustomComponent(componentRef: ComponentRef<any>, submenuOption: MepGridContextMenu<T>): void {
    this.setComponentInputs(componentRef, submenuOption);
    this.subscribeToComponentOutputs(componentRef, submenuOption);
  }

  private setComponentInputs(componentRef: ComponentRef<any>, submenuOption: MepGridContextMenu<T>): void {
    if (!submenuOption.customComponentInputs) {
      return;
    }

    Object.entries(submenuOption.customComponentInputs).forEach(([key, value]) => {
      componentRef.setInput(key, value);
    });
  }

  private subscribeToComponentOutputs(componentRef: ComponentRef<any>, submenuOption: MepGridContextMenu<T>): void {
    if (!submenuOption.customComponentOutputs) {
      return;
    }

    Object.entries(submenuOption.customComponentOutputs).forEach(([key, handler]) => {
      this.subscribeToOutput(componentRef, key, handler, submenuOption.action);
    });
  }

  private subscribeToOutput(
    componentRef: ComponentRef<any>,
    outputKey: string,
    handler: (event: any) => void,
    action: T
  ): void {
    const output = componentRef.instance[outputKey];
    if (!output?.subscribe) {
      return;
    }

    output.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((value: any) => {
      handler(value);
      this.menuItemClicked.emit({ action });
    });
  }
}
