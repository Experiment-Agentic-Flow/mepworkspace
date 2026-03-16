import { Injectable, signal, inject, WritableSignal } from '@angular/core';
import { ThemeService } from '@hcworkspace/fabui-design/shared/util';

interface ViewerThemeTarget {
  settings?: {
    darkModeMaterials?: boolean;
  };
}

@Injectable({ providedIn: 'root' })
export class ViewerThemeService {
  private readonly themeService = inject(ThemeService);

  /** Track current theme for passing to tc-fab-viewer-3d */
  readonly currentTheme: WritableSignal<'light' | 'dark'> = signal<'light' | 'dark'>(
    this.themeService.isDarkMode() ? 'dark' : 'light'
  );

  /**
   * Update theme settings based on current document theme.
   * Note: backgroundColor is now auto-detected by fab-3d-viewer from document's data-theme
   */
  updateBackgroundColorFromTheme(viewerInstance: ViewerThemeTarget | null | undefined): void {
    const isDark = this.themeService.isDarkMode();
    this.currentTheme.set(isDark ? 'dark' : 'light');

    if (viewerInstance?.settings) {
      try {
        viewerInstance.settings.darkModeMaterials = isDark;
      } catch {
        // Ignore - viewer may not support dark mode settings
      }
    }
  }

  /**
   * Directly update inline styles on contextual toolbar and settings panel.
   * This ensures dark mode works even when components use inline styles
   */
  updateViewerPanelStyles(viewerElement: HTMLElement | undefined, isDark: boolean): void {
    if (!viewerElement) return;

    const viewerContainer = viewerElement.querySelector('tc-fab-viewer-3d');
    if (!viewerContainer) return;

    const root = document.documentElement;
    const computedStyle = window.getComputedStyle(root);

    const bgColor = computedStyle.getPropertyValue('--modus-wc-color-base-100').trim() || (isDark ? '#171c1e' : '#fff');
    const borderColor =
      computedStyle.getPropertyValue('--modus-wc-color-base-300').trim() || (isDark ? '#3a3f47' : '#e5e7eb');
    const textColor =
      computedStyle.getPropertyValue('--modus-wc-color-base-content').trim() || (isDark ? '#e8eaed' : '#252a2e');
    const headerBgColor =
      computedStyle.getPropertyValue('--modus-wc-color-base-200').trim() || (isDark ? '#252a2e' : '#f9fafb');

    const contextualToolbar = viewerContainer.querySelector('.contextual-toolbar') as HTMLElement;
    if (contextualToolbar) {
      contextualToolbar.style.backgroundColor = bgColor;
      contextualToolbar.style.color = textColor;

      const allElements = contextualToolbar.querySelectorAll('*');
      allElements.forEach((el: Element) => {
        const htmlEl = el as HTMLElement;
        if (
          htmlEl.style.backgroundColor &&
          (htmlEl.style.backgroundColor === 'white' || htmlEl.style.backgroundColor === 'rgb(255, 255, 255)')
        ) {
          htmlEl.style.backgroundColor = bgColor;
        }
        if (['DIV', 'SPAN', 'P', 'H4', 'H5', 'H6', 'LABEL'].includes(el.tagName)) {
          if (!htmlEl.style.color || htmlEl.style.color === 'rgb(37, 42, 46)') {
            htmlEl.style.color = textColor;
          }
        }
      });

      const dropdowns = contextualToolbar.querySelectorAll('div[style*="position: absolute"]');
      dropdowns.forEach((dropdown: Element) => {
        const htmlEl = dropdown as HTMLElement;
        htmlEl.style.backgroundColor = bgColor;
        htmlEl.style.borderColor = borderColor;
        htmlEl.style.color = textColor;
      });
    }

    const settingsPanelContainer = Array.from(viewerContainer.querySelectorAll('div')).find((div: Element) => {
      const htmlEl = div as HTMLElement;
      const style = htmlEl.getAttribute('style') || '';
      return (
        style.includes('position: absolute') &&
        style.includes('right:') &&
        (style.includes('z-index: 9998') || style.includes('z-index:9998'))
      );
    }) as HTMLElement;

    if (settingsPanelContainer) {
      settingsPanelContainer.style.backgroundColor = bgColor;
      settingsPanelContainer.style.color = textColor;

      const updateNestedStyles = (container: HTMLElement) => {
        const allElements = container.querySelectorAll('*');
        allElements.forEach((el: Element) => {
          const htmlEl = el as HTMLElement;
          const tagName = el.tagName.toLowerCase();

          if (
            tagName.startsWith('modus-wc-') ||
            tagName.startsWith('modus-') ||
            ['input', 'select', 'textarea', 'button'].includes(tagName)
          ) {
            return;
          }

          let parent = htmlEl.parentElement;
          while (parent) {
            const parentTag = parent.tagName.toLowerCase();
            if (parentTag.startsWith('modus-wc-') || parentTag.startsWith('modus-')) return;
            parent = parent.parentElement;
          }

          const inlineStyle = htmlEl.getAttribute('style') || '';

          if (
            inlineStyle.includes('background-color: white') ||
            inlineStyle.includes('background-color:white') ||
            inlineStyle.includes('background: white') ||
            inlineStyle.includes('background:white')
          ) {
            htmlEl.style.backgroundColor = bgColor;
          }

          if (
            tagName === 'div' &&
            (inlineStyle.includes('cursor: pointer') || inlineStyle.includes('cursor:pointer'))
          ) {
            htmlEl.style.backgroundColor = headerBgColor;
            htmlEl.style.color = textColor;
            if (inlineStyle.includes('border-bottom')) {
              htmlEl.style.borderBottomColor = borderColor;
            }
          }

          if (['div', 'span', 'p', 'h2', 'h3', 'h4', 'h5', 'h6', 'label'].includes(tagName)) {
            const currentColor = htmlEl.style.color || window.getComputedStyle(htmlEl).color;
            if (!currentColor || currentColor === 'rgb(37, 42, 46)' || currentColor === 'rgb(107, 114, 128)') {
              htmlEl.style.color = textColor;
            }
          }

          if (tagName === 'i' || el.classList.contains('modus-icons')) {
            htmlEl.style.color = textColor;
          }
        });
      };

      updateNestedStyles(settingsPanelContainer);
    }
  }

  /**
   * Remove gradients and fix drop shadows from toolbar dropdowns
   */
  removeToolbarGradients(viewerElement: HTMLElement | undefined): void {
    if (!viewerElement) return;

    const viewer = viewerElement.querySelector('tc-fab-viewer-3d') || viewerElement;
    const dropdowns = viewer.querySelectorAll(
      '.connect-dropdown, .dropdown-menu, [class*="dropdown"], [role="menu"], div[style*="position: absolute"], div[style*="position:absolute"]'
    );

    dropdowns.forEach((dropdown: Element) => {
      const el = dropdown as HTMLElement;
      const computedStyle = window.getComputedStyle(el);
      if (computedStyle.display === 'none' || computedStyle.visibility === 'hidden') return;

      if (el.style.backgroundImage?.includes('gradient')) {
        el.style.backgroundImage = 'none';
        el.style.background = 'var(--modus-wc-color-base-100, #fff)';
      }
      if (computedStyle.backgroundImage?.includes('gradient')) {
        el.style.backgroundImage = 'none';
        el.style.background = 'var(--modus-wc-color-base-100, #fff)';
      }
      if (computedStyle.boxShadow && computedStyle.boxShadow !== 'none') {
        const shadowParts = computedStyle.boxShadow.split(',');
        if (shadowParts.length > 2) {
          el.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05)';
        }
      }

      const allChildren = el.querySelectorAll('*');
      allChildren.forEach((child: Element) => {
        const childEl = child as HTMLElement;
        const childStyle = window.getComputedStyle(childEl);

        if (childEl.style.backgroundImage?.includes('gradient')) {
          childEl.style.backgroundImage = 'none';
          childEl.style.background = 'transparent';
        }
        if (childStyle.backgroundImage?.includes('gradient')) {
          childEl.style.backgroundImage = 'none';
          childEl.style.background =
            childEl.classList.contains('dropdown-item') || childEl.getAttribute('role') === 'menuitem'
              ? 'transparent'
              : 'var(--modus-wc-color-base-100, #fff)';
        }
        if (childStyle.textShadow && childStyle.textShadow !== 'none') {
          childEl.style.textShadow = 'none';
        }
        if (childEl.classList.contains('dropdown-item') || childEl.getAttribute('role') === 'menuitem') {
          childEl.style.boxShadow = 'none';
        }
        if (
          childEl.classList.contains('dropdown-item') ||
          childEl.getAttribute('role') === 'menuitem' ||
          childStyle.cursor === 'pointer'
        ) {
          childEl.style.border = 'none';
          childEl.style.borderTop = 'none';
          childEl.style.borderBottom = 'none';
          childEl.style.borderLeft = 'none';
          childEl.style.borderRight = 'none';
          childEl.style.outline = 'none';
        }
        if (childStyle.border && childStyle.border !== 'none' && childStyle.border !== '0px') {
          childEl.style.border = 'none';
        }
      });
    });
  }

  /**
   * Set up MutationObserver to remove gradients from dynamically added dropdowns
   */
  setupGradientRemovalObserver(viewerElement: HTMLElement | undefined): void {
    if (!viewerElement) return;

    const viewer = viewerElement.querySelector('tc-fab-viewer-3d') || viewerElement;

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node as HTMLElement;
            if (
              el.matches?.('.connect-dropdown, .dropdown-menu, [class*="dropdown"], [role="menu"]') ||
              el.querySelector?.('.connect-dropdown, .dropdown-menu, [class*="dropdown"], [role="menu"]')
            ) {
              setTimeout(() => this.removeToolbarGradients(viewerElement), 50);
            }
            if (el.style.backgroundImage?.includes('gradient') || el.style.background?.includes('gradient')) {
              el.style.backgroundImage = 'none';
              el.style.background = 'var(--modus-wc-color-base-100, #fff)';
            }
            const children = el.querySelectorAll('*');
            children.forEach((child: Element) => {
              const childEl = child as HTMLElement;
              if (
                childEl.style.backgroundImage?.includes('gradient') ||
                childEl.style.background?.includes('gradient')
              ) {
                childEl.style.backgroundImage = 'none';
                childEl.style.background = 'transparent';
              }
            });
          }
        });
      });
    });

    observer.observe(viewer, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style'],
    });

    setInterval(() => this.removeToolbarGradients(viewerElement), 500);
  }
}
