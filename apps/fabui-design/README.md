# FAB UI Application

**Corsa FAB UI** - A modern, responsive Angular application built with Modus 2.0 design system.

---

## Overview

FAB UI is the primary user interface for the Corsa application, providing a comprehensive platform for project management, sandbox modules, and administrative tools. The application is built with Angular 18+ and follows modern responsive design principles to ensure optimal user experience across all device sizes.

## Key Features

- ✅ **Fully Responsive Design** - Optimized for mobile, tablet, and desktop
- ✅ **Modus 2.0 Integration** - Consistent design language using Trimble Modus components
- ✅ **Angular Standalone Components** - Modern Angular architecture with signals
- ✅ **NgRx State Management** - Centralized state management with facades
- ✅ **Internationalization (i18n)** - Multi-language support via Transloco
- ✅ **Comprehensive Testing** - Unit tests with Jest and E2E testing support
- ✅ **Accessibility** - WCAG 2.1 AA compliant

---

## Quick Start

### Development Server

```bash
# Start the development server (default; no Module Federation)
npx nx serve fabui-design

# Start with Module Federation (for Civil 3D Viewer remote)
npx nx run fabui-design:serve-mf
```

Navigate to `http://localhost:4200/`. The app will automatically reload if you change any source files.

**Civil 3D Viewer:** When using `serve-mf`, the Civil 3D Viewer remote is loaded from the URL in `public/module-federation.manifest.json`. See [docs/MODULE-FEDERATION-CIVIL-3D-VIEWER.md](docs/MODULE-FEDERATION-CIVIL-3D-VIEWER.md) for details and revert instructions.

### Build

```bash
# Production build
npx nx build fabui

# Build with specific configuration
npx nx build fabui --configuration=production
```

### Testing

```bash
# Run unit tests
npx nx test fabui

# Run tests in watch mode
npx nx test fabui --watch

# Run tests with coverage
npx nx test fabui --coverage
```

---

## Project Structure

```
apps/fabui-design/
├── docs/                                    # Documentation
│   ├── responsive-design-guide.md           # 📱 Comprehensive responsive guide
│   ├── responsive-quick-reference.md        # ⚡ Quick reference card
│   ├── mobile-responsive-page-headers.md    # Page header patterns
│   ├── modal-form-alignment-guide.md        # Form and modal guidelines
│   ├── angular18-testing-guide.md           # Testing documentation
│   └── ...
├── src/
│   ├── app/
│   │   ├── layout/                          # Main layout components
│   │   │   ├── fabui-layout.component.ts    # Primary layout with responsive nav
│   │   │   ├── fabui-layout.component.html
│   │   │   └── fabui-layout.component.scss
│   │   ├── +state/                          # NgRx state management
│   │   ├── module-configs/                  # Module configurations
│   │   ├── module-services/                 # Application services
│   │   ├── app.config.ts                    # App configuration
│   │   └── app.routes.ts                    # Route definitions
│   ├── assets/
│   │   ├── i18n/                            # Translation files
│   │   └── images/                          # Static images
│   ├── styles/                              # Global styles
│   │   ├── variables.scss                   # SCSS variables
│   │   └── ...
│   └── environments/                        # Environment configs
├── project.json                             # Nx project configuration
├── tsconfig.json                            # TypeScript configuration
└── README.md                                # This file
```

---

## Responsive Design

FAB UI is fully responsive and supports three device categories:

| Device | Width Range | Behavior |
|--------|-------------|----------|
| 📱 **Mobile** | 0px - 768px | Slide-in navigation overlay |
| 📱 **Tablet** | 769px - 1200px | Icon-only nav (expandable to full) |
| 💻 **Desktop** | 1201px+ | Full-width navigation sidebar |

### Key Responsive Features

- **Adaptive Side Navigation**
  - Mobile: Slide-in overlay (250px) with dark backdrop
  - Tablet: Icon-only (60px) by default, expandable to 250px
  - Desktop: Full sidebar (250px) with icons and labels

- **Responsive Page Headers**
  - Desktop: Full buttons with icon + text
  - Mobile: Icon-only buttons to save space
  - Subtitles scale down but remain visible

- **Touch-Optimized**
  - Minimum 40×40px touch targets
  - Optimized spacing for mobile interactions
  - Smooth transitions and animations

### Documentation

📚 **Comprehensive Guides:**
- **[Responsive Design Guide](./docs/responsive-design-guide.md)** - Complete responsive documentation
- **[Quick Reference](./docs/responsive-quick-reference.md)** - At-a-glance patterns and breakpoints
- **[Mobile Page Headers](./docs/mobile-responsive-page-headers.md)** - Standardized header patterns
- **[Modal & Form Alignment](./docs/modal-form-alignment-guide.md)** - Form responsiveness

---

## Architecture

### Technology Stack

- **Framework:** Angular 18+ (Standalone Components)
- **State Management:** NgRx with Facades
- **UI Components:** Modusy (Custom Angular Components Library)
- **Styling:** SCSS with Trimble themes
- **Grid Library:** DevExtreme Data Grid
- **Internationalization:** Transloco
- **Testing:** Jest (unit), Karma (legacy support)
- **Build Tool:** Nx with Webpack

#### About Modusy Components

FAB UI Design uses **Modusy** - a custom Angular component library (`@hcworkspace/fabui-design/ui-components`) that provides pure Angular replacements for Modus 2.0 Web Components. Modusy offers the same API as Modus WC but with better Angular integration:

**Key Advantages:**
- ✅ Native `formControlName` support (no bridge pattern needed)
- ✅ Pure Angular components (no Web Components overhead)
- ✅ Full TypeScript IntelliSense
- ✅ Same API as Modus WC (drop-in replacement)
- ✅ No setup required (no `defineCustomElements()` call)

**Available Components:**
Accordion, Alert, Badge, Button, Checkbox, Chip, Collapse, Date, Icon, Loader, Modal, NumberInput, Progress, Radio, Select, Skeleton, Switch, Tabs, TextInput, Textarea, Tooltip

**Usage:**
```typescript
import { ModusWcButton, ModusWcTextInput } from '@hcworkspace/fabui-design/ui-components';
```

**Documentation:** See [`libs/fabui-design/ui-components/README.md`](../../libs/fabui-design/ui-components/README.md) for full API reference.

### Key Patterns

**Standalone Components:**
```typescript
@Component({
  selector: 'fabui-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './fabui-layout.component.html',
  styleUrls: ['./fabui-layout.component.scss']
})
export class FabuiLayoutComponent { }
```

**Signal-Based State:**
```typescript
// Modern Angular signals for local state
sideNavExpanded = signal(true);
userName = signal('');
```

**NgRx Facades:**
```typescript
// Encapsulated state management
constructor(
  private navigationFacade: NavigationFacade,
  private authFacade: MepAuthenticateFacade
) {}
```

**Responsive Detection:**
```typescript
@HostListener('window:resize')
onResize(): void {
  this.checkScreenSize();
}
```

---

## Development Guidelines

### Code Style

- Follow Angular style guide
- Use TypeScript strict mode
- Prefer standalone components
- Use signals for local state
- Use NgRx facades for shared state
- Write unit tests for all components
- Document complex logic

### Component Creation

```bash
# Generate a new component
npx nx g @nx/angular:component my-component --project=fabui --standalone

# Generate a new service
npx nx g @nx/angular:service my-service --project=fabui
```

### Adding Responsive Styles

1. **Import shared styles:**
   ```scss
   @import 'trimbleThemes/theme.scss';
   ```

2. **Use standard breakpoints:**
   ```scss
   // Mobile
   @media (max-width: 768px) {
     // Mobile-specific styles
   }
   
   // Tablet
   @media (min-width: 769px) and (max-width: 1200px) {
     // Tablet-specific styles
   }
   ```

3. **Follow patterns from documentation:**
   - See [Responsive Design Guide](./docs/responsive-design-guide.md)
   - Reference existing responsive components

### Testing Requirements

- **Unit Tests:** Required for all components and services
- **Coverage Target:** >80% for new code
- **Test Files:** Co-located with components (`.spec.ts`)

**Run tests before committing:**
```bash
npx nx test fabui
npx nx lint fabui
```

---

## Configuration

### Environment Files

```typescript
// src/environments/environment.ts (development)
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};

// src/environments/environment.prod.ts (production)
export const environment = {
  production: true,
  apiUrl: 'https://api.example.com'
};
```

### Module Configuration

- **Authentication:** `module-configs/mep-authenticate-data-access.config.ts`
- **Navigation:** `module-configs/navigation.config.ts`
- **Feature Modules:** `module-configs/mep-feature.config.ts`

---

## Internationalization

FAB UI supports multiple languages using Transloco.

### Translation Files

```
src/assets/i18n/
├── en-US.json   # US English
├── en-GB.json   # British English
└── en.json      # Default English
```

### Usage

```typescript
// In templates
{{ 'projects.title' | transloco }}

// In components
constructor(private translocoService: TranslocoService) {}

this.translocoService.translate('projects.title');
```

### Adding New Translations

1. Add key to translation files (e.g., `en-US.json`)
2. Use `transloco` pipe in templates
3. Test with different locales

---

## State Management

### NgRx Facades

FAB UI uses the facade pattern to simplify NgRx interactions:

**Navigation Facade:**
```typescript
export class NavigationFacade {
  isSidebarExpanded$ = this.store.select(selectIsSidebarExpanded);
  
  setIsSidebarExpanded(expanded: boolean): void {
    this.store.dispatch(NavigationActions.setSidebarExpanded({ expanded }));
  }
}
```

**Usage in Components:**
```typescript
constructor(private navigationFacade: NavigationFacade) {
  this.navigationFacade.isSidebarExpanded$
    .pipe(takeUntilDestroyed())
    .subscribe(expanded => {
      this.sideNavExpanded.set(expanded);
    });
}
```

---

## Styling & Theming

### Modusy Components

FAB UI Design uses Modusy components (pure Angular implementation):

```typescript
import { ModusWcButton } from '@hcworkspace/fabui-design/ui-components';

@Component({
  imports: [ModusWcButton],
  template: `
    <modus-wc-button 
      color="primary" 
      size="md"
      variant="fill"
      (buttonClick)="handleClick()">
      <i class="modus-icons">add</i>
      <span>Create New</span>
    </modus-wc-button>
  `
})
```

**Reactive Forms Integration:**
```typescript
import { ModusWcTextInput } from '@hcworkspace/fabui-design/ui-components';

// Direct formControlName support - no bridge pattern needed
<form [formGroup]="form">
  <modus-wc-text-input 
    formControlName="email"
    label="Email"
    [required]="true">
  </modus-wc-text-input>
</form>
```

### Global Styles

- **Theme:** `src/styles.scss` imports Trimble themes
- **Variables:** `src/styles/variables.scss` defines SCSS variables
- **Overrides:** Component-specific overrides in respective `.scss` files

### CSS Custom Properties

```scss
:root {
  --modus-wc-color-primary: #0063a3;
  --modus-wc-color-secondary: #6a6e79;
  --page-padding: 2rem;
}
```

---

## Performance

### Best Practices

- ✅ Use `OnPush` change detection where applicable
- ✅ Lazy load feature modules
- ✅ Optimize images (WebP, proper sizing)
- ✅ Use `trackBy` in `*ngFor` loops
- ✅ Unsubscribe from observables (`takeUntilDestroyed`)
- ✅ Minimize bundle size with tree-shaking

### Build Optimization

```bash
# Production build with optimization
npx nx build fabui --configuration=production

# Analyze bundle size
npx nx build fabui --stats-json
npx webpack-bundle-analyzer dist/apps/fabui-design/stats.json
```

---

## Troubleshooting

### Common Issues

**Issue: Side navigation not responsive**
- Check browser window width
- Verify `checkScreenSize()` is called on init
- Test at exact breakpoints (768px, 1200px)

**Issue: Styles not loading**
- Ensure SCSS imports are correct
- Check for CSS specificity conflicts
- Verify Modus theme is imported

**Issue: Tests failing**
- Run `npm ci --legacy-peer-deps` to reinstall dependencies
- Check for missing test mocks
- Verify test configuration in `jest.config.ts`

### Debugging

```bash
# Serve with source maps for debugging
npx nx serve fabui --source-map

# Run tests in debug mode
node --inspect-brk ./node_modules/.bin/jest --runInBand
```

---

## Contributing

### Workflow

1. **Create feature branch** from `main`
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make changes** following code standards
   - Write tests for new features
   - Follow responsive design patterns
   - Update documentation as needed

3. **Test thoroughly**
   ```bash
   npx nx test fabui
   npx nx lint fabui
   npx nx affected --target=test
   ```

4. **Commit with conventional commits**
   ```bash
   git commit -m "feat(fabui): add new feature"
   git commit -m "fix(fabui): resolve navigation issue"
   ```

5. **Push and create PR**
   ```bash
   git push origin feature/my-feature
   ```

### Code Review Checklist

- [ ] Code follows Angular style guide
- [ ] Responsive design patterns followed
- [ ] Unit tests written and passing
- [ ] Linting passes with no errors
- [ ] Documentation updated
- [ ] Accessibility verified
- [ ] Browser compatibility tested

---

## Resources

### Internal Documentation

- [Responsive Design Guide](./docs/responsive-design-guide.md)
- [Quick Reference](./docs/responsive-quick-reference.md)
- [Mobile Page Headers](./docs/mobile-responsive-page-headers.md)
- [Testing Guide](./docs/angular18-testing-guide.md)
- [Integration Notes](./docs/integration-notes.md)

### External Resources

- [Angular Documentation](https://angular.io/docs)
- [Modus Documentation](https://modus.trimble.com/)
- [NgRx Documentation](https://ngrx.io/)
- [Nx Documentation](https://nx.dev/)

---

## Support

### Getting Help

- **Documentation:** Check `docs/` folder for guides
- **Architecture Questions:** Review `.cursor/rules/` for patterns
- **Bug Reports:** Create an issue with reproduction steps
- **Feature Requests:** Discuss with team before implementation

### Useful Commands

```bash
# Development
npx nx serve fabui                    # Start dev server
npx nx build fabui                    # Build for production
npx nx test fabui                     # Run unit tests
npx nx lint fabui                     # Lint code

# Project Analysis
npx nx graph --focus fabui            # View dependency graph
npx nx affected --target=test         # Test affected projects
npx nx format:write                   # Format code

# Nx Generators
npx nx g @nx/angular:component <name> --project=fabui
npx nx g @nx/angular:service <name> --project=fabui
```

---

## License

Copyright © 2025 Trimble Inc. All rights reserved.

---

**Maintained By:** FAB UI Development Team  
**Last Updated:** November 13, 2025  
**Version:** 1.0.0

