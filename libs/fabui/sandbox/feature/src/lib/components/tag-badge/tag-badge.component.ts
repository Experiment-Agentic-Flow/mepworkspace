import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcBadge } from '@trimble-oss/moduswebcomponents-angular';
import { TagStandardsService, TagCategory, TagType } from '../../services/tag-standards.service';

/**
 * Automatic tag badge component
 * Automatically applies the correct styling based on tag category
 * 
 * Usage:
 *   <fabui-tag-badge [name]="tag.name" [category]="tag.category" [color]="tag.color"></fabui-tag-badge>
 */
@Component({
  selector: 'fabui-tag-badge',
  standalone: true,
  imports: [CommonModule, ModusWcBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (tagType()) {
      @case (TagType.Status) {
        <modus-wc-badge [color]="modusColor()" size="md">{{ name() }}</modus-wc-badge>
      }
      @case (TagType.Priority) {
        <modus-wc-badge [color]="modusColor()" size="md">{{ name() }}</modus-wc-badge>
      }
      @case (TagType.Department) {
        <span class="department-tag" [style.--dept-color]="color()">
          <i class="modus-icons" aria-hidden="true">map_marker</i>
          {{ name() }}
        </span>
      }
      @case (TagType.Scope) {
        <span class="scope-badge" [style.border-color]="color()" [style.color]="color()">
          {{ name() }}
        </span>
      }
      @case (TagType.Count) {
        <modus-wc-badge [color]="modusColor()" size="md" variant="counter">{{ name() }}</modus-wc-badge>
      }
      @default {
        <!-- User Defined: Pills with counter variant - using secondary for better dark mode contrast -->
        <modus-wc-badge color="secondary" size="md" variant="counter">{{ name() }}</modus-wc-badge>
      }
    }
  `,
  styles: [`
    :host {
      display: inline-flex;
    }
    
    .department-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      font-size: 0.75rem;
      font-weight: 500;
      background-color: color-mix(in srgb, var(--dept-color, #6a6e79) 15%, transparent);
      color: var(--dept-color, #6a6e79);
      border-radius: 9999px;
      border: 1px solid color-mix(in srgb, var(--dept-color, #6a6e79) 30%, transparent);
      
      .modus-icons {
        font-family: 'modus-icons' !important;
        font-size: 12px;
        line-height: 1;
        font-feature-settings: 'liga';
        -webkit-font-smoothing: antialiased;
      }
    }
    
    .scope-badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      font-size: 0.75rem;
      font-weight: 500;
      background-color: transparent;
      border: 1px solid currentColor;
      border-radius: 9999px;
    }
  `]
})
export class TagBadgeComponent {
  // Input signals
  name = input.required<string>();
  category = input.required<TagCategory>();
  color = input<string>('#6a6e79');
  
  // Expose TagType enum to template
  TagType = TagType;
  
  constructor(private tagStandardsService: TagStandardsService) {}
  
  // Computed: Get tag type from category
  tagType = computed(() => {
    return this.tagStandardsService.getTagTypeFromCategory(this.category());
  });
  
  // Computed: Get Modus color from hex
  modusColor = computed(() => {
    const semanticColor = this.tagStandardsService.getModusColorFromHex(this.color());
    return semanticColor?.modusProp || 'tertiary';
  });
}

