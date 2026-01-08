import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TagBadgeComponent } from './tag-badge.component';
import { TagCategory } from '../../services/tag-standards.service';

/**
 * Project Tag Badge Component
 * Automatically displays project tags (strings) with correct styling
 * Defaults to Custom category for string tags without category info
 * 
 * Usage:
 *   <fabui-project-tag-badge [tag]="tagName"></fabui-project-tag-badge>
 *   @for (tag of projectTags(); track tag) {
 *     <fabui-project-tag-badge [tag]="tag"></fabui-project-tag-badge>
 *   }
 */
@Component({
  selector: 'fabui-project-tag-badge',
  standalone: true,
  imports: [CommonModule, TagBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="custom-tag-badge">{{ tag() }}</span>
  `,
  styles: [`
    :host { 
      display: inline-flex; 
    }
    
    .custom-tag-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.625rem;
      font-size: 0.75rem;
      font-weight: 500;
      background-color: var(--modus-wc-color-base-200, #e0e1e9);
      color: var(--modus-wc-color-base-content, #464b52);
      border: 1px solid var(--modus-wc-color-base-300, #b7b9c3);
      border-radius: 1rem;
      line-height: 1;
    }
    
    /* Dark mode support */
    :host-context([data-theme='modus-modern-dark']) .custom-tag-badge,
    :host-context([data-theme='modus-classic-dark']) .custom-tag-badge {
      background-color: var(--modus-wc-color-gray-7, #464b52);
      color: var(--modus-wc-color-gray-1, #cbcdd6);
      border-color: var(--modus-wc-color-gray-6, #585c65);
    }
  `]
})
export class ProjectTagBadgeComponent {
  tag = input.required<string>();
  
  // Expose TagCategory to template
  TagCategory = TagCategory;
}

