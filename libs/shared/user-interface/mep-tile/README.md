# mep-tile

A reusable Angular tile component for displaying action cards in the MEP Workspace.

## Usage

```typescript
import { MepTileComponent } from '@hcworkspace/shared/user-interface/mep-tile';

@Component({
  selector: 'app-my-component',
  standalone: true,
  imports: [MepTileComponent],
  template: `
    <mep-tile
      [icon]="'/assets/images/menu/icon-drawings.svg'"
      [title]="'Drawings'"
      [description]="'Import and manage your construction drawings with precision and ease.'"
      [buttonText]="'Add drawings'"
      (buttonClick)="onAddDrawings()"
    />
  `,
})
export class MyComponent {
  onAddDrawings() {
    // Handle button click
  }
}
```

## Properties

| Property      | Type     | Required | Description                                                           |
| ------------- | -------- | -------- | --------------------------------------------------------------------- |
| `icon`        | `string` | Yes      | SVG icon path for the tile (e.g., '/assets/images/icon-drawings.svg') |
| `title`       | `string` | Yes      | Title text displayed in the tile                                      |
| `description` | `string` | Yes      | Description text displayed in the tile                                |
| `buttonText`  | `string` | Yes      | Text for the action button                                            |

## Events

| Event         | Type   | Description                             |
| ------------- | ------ | --------------------------------------- |
| `buttonClick` | `void` | Emitted when the tile button is clicked |

## Styling

The tile component follows the Trimble design system with:

- Responsive grid layout support
- Hover effects on the card
- Button hover and focus states matching the Separate Windows button in takeoff
- Button width that resizes with the tile width

## Design Reference

The tile design is based on the Figma specifications:
[Figma Design Link](https://www.figma.com/design/5fscHHe1mWfXHSV6G52vWz/branch/4H1VReXfpCxXJzzwawFzJ5/Estimation-MEP---Main?m=auto&node-id=11910-179844&t=tjGtMrigJgtJSzAp-1)
