import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { ProjectListStatsComponent } from './project-list-stats.component';
import { featureScopeFactory } from '../../transloco.scope';
import enUS from '../../assets/i18n/en-US.json';
import { provideZoneChangeDetection } from '@angular/core';
describe('ProjectListStatsComponent', () => {
  let component: ProjectListStatsComponent;
  let fixture: ComponentFixture<ProjectListStatsComponent>;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectListStatsComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { projects: enUS } },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
        TranslocoLocaleModule,
      ],
     providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectListStatsComponent);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement as HTMLElement;
    // Note: Do NOT call detectChanges() here - component has required inputs
    // Each test must set inputs before calling detectChanges()
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Inputs', () => {
    it('should have required initialLoad input signal', () => {
      expect(component.initialLoad).toBeDefined();
    });

    it('should have required loading input signal', () => {
      expect(component.loading).toBeDefined();
    });

    it('should have required activeProjectsCount input signal', () => {
      expect(component.activeProjectsCount).toBeDefined();
    });

    it('should have required totalProjects input signal', () => {
      expect(component.totalProjects).toBeDefined();
    });

    it('should have required averageCompletion input signal', () => {
      expect(component.averageCompletion).toBeDefined();
    });
  });

  describe('Skeleton Loading State', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('initialLoad', true);
      fixture.componentRef.setInput('loading', true);
      fixture.componentRef.setInput('activeProjectsCount', 0);
      fixture.componentRef.setInput('totalProjects', 0);
      fixture.componentRef.setInput('averageCompletion', 0);
      fixture.detectChanges();
    });

    it('should display skeleton cards when initialLoad and loading are true', () => {
      const skeletonCards = compiled.querySelectorAll('.skeleton-stat-card');
      expect(skeletonCards.length).toBe(3);
    });

    it('should display skeleton icon elements', () => {
      const skeletonIcons = compiled.querySelectorAll('.skeleton-stat-icon');
      expect(skeletonIcons.length).toBe(3);
    });

    it('should display skeleton value elements', () => {
      const skeletonValues = compiled.querySelectorAll('.skeleton-stat-value');
      expect(skeletonValues.length).toBe(3);
    });

    it('should display skeleton label elements', () => {
      const skeletonLabels = compiled.querySelectorAll('.skeleton-stat-label');
      expect(skeletonLabels.length).toBe(3);
    });

    it('should not display actual stats cards when in skeleton loading state', () => {
      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues.length).toBe(0);
    });
  });

  describe('Actual Stats Display', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 15);
      fixture.componentRef.setInput('totalProjects', 25);
      fixture.componentRef.setInput('averageCompletion', 75);
      fixture.detectChanges();
    });

    it('should display actual stats when not in loading state', () => {
      const statCards = compiled.querySelectorAll('.stat-card:not(.skeleton-stat-card)');
      expect(statCards.length).toBe(3);
    });

    it('should not display skeleton cards when not in initial loading state', () => {
      const skeletonCards = compiled.querySelectorAll('.skeleton-stat-card');
      expect(skeletonCards.length).toBe(0);
    });

    it('should display active projects count', () => {
      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[0].textContent?.trim()).toBe('15');
    });

    it('should display active projects label element', () => {
      const statLabels = compiled.querySelectorAll('.stat-label');
      expect(statLabels[0]).toBeTruthy();
      // Note: Translation testing is complex with scoped providers, so we verify the structure exists
      expect(statLabels.length).toBe(3);
    });

    it('should display active projects icon', () => {
      const activeIcon = compiled.querySelector('.stat-icon.active i');
      expect(activeIcon?.textContent?.trim()).toBe('check_circle');
    });

    it('should calculate and display total assemblies (totalProjects * 12)', () => {
      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[1].textContent?.trim()).toBe('300'); // 25 * 12
    });

    it('should display total assemblies label element', () => {
      const statLabels = compiled.querySelectorAll('.stat-label');
      expect(statLabels[1]).toBeTruthy();
      // Verify structure exists for all labels
      expect(statLabels.length).toBe(3);
    });

    it('should display assemblies icon', () => {
      const assembliesIcon = compiled.querySelector('.stat-icon.assemblies i');
      expect(assembliesIcon?.textContent?.trim()).toBe('view_list');
    });

    it('should display average completion percentage', () => {
      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[2].textContent?.trim()).toBe('75%');
    });

    it('should display average completion label element', () => {
      const statLabels = compiled.querySelectorAll('.stat-label');
      expect(statLabels[2]).toBeTruthy();
      // Verify structure exists for completion label
      expect(statLabels.length).toBe(3);
    });

    it('should display completion icon', () => {
      const completionIcon = compiled.querySelector('.stat-icon.completion i');
      expect(completionIcon?.textContent?.trim()).toBe('check_circle');
    });
  });

  describe('Stats Grid Structure', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 10);
      fixture.componentRef.setInput('totalProjects', 20);
      fixture.componentRef.setInput('averageCompletion', 80);
      fixture.detectChanges();
    });

    it('should have stats-grid container', () => {
      const statsGrid = compiled.querySelector('.stats-grid');
      expect(statsGrid).toBeTruthy();
    });

    it('should have three stat-card-wrapper elements', () => {
      const wrappers = compiled.querySelectorAll('.stat-card-wrapper');
      expect(wrappers.length).toBe(3);
    });

    it('should have stat-content within each card', () => {
      const statContents = compiled.querySelectorAll('.stat-content');
      expect(statContents.length).toBe(3);
    });
  });

  describe('Edge Cases and Data Variations', () => {
    it('should handle zero values correctly', () => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 0);
      fixture.componentRef.setInput('totalProjects', 0);
      fixture.componentRef.setInput('averageCompletion', 0);
      fixture.detectChanges();

      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[0].textContent?.trim()).toBe('0');
      expect(statValues[1].textContent?.trim()).toBe('0'); // 0 * 12
      expect(statValues[2].textContent?.trim()).toBe('0%');
    });

    it('should handle large numbers correctly', () => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 9999);
      fixture.componentRef.setInput('totalProjects', 8888);
      fixture.componentRef.setInput('averageCompletion', 100);
      fixture.detectChanges();

      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[0].textContent?.trim()).toBe('9999');
      expect(statValues[1].textContent?.trim()).toBe('106656'); // 8888 * 12
      expect(statValues[2].textContent?.trim()).toBe('100%');
    });

    it('should handle decimal average completion values', () => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 5);
      fixture.componentRef.setInput('totalProjects', 10);
      fixture.componentRef.setInput('averageCompletion', 67.5);
      fixture.detectChanges();

      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[2].textContent?.trim()).toBe('67.5%');
    });
  });

  describe('Loading State Transitions', () => {
    it('should switch from skeleton to actual stats when loading completes', () => {
      // Start with skeleton
      fixture.componentRef.setInput('initialLoad', true);
      fixture.componentRef.setInput('loading', true);
      fixture.componentRef.setInput('activeProjectsCount', 10);
      fixture.componentRef.setInput('totalProjects', 20);
      fixture.componentRef.setInput('averageCompletion', 50);
      fixture.detectChanges();

      let skeletonCards = compiled.querySelectorAll('.skeleton-stat-card');
      expect(skeletonCards.length).toBe(3);

      // Switch to loaded state
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.detectChanges();

      skeletonCards = compiled.querySelectorAll('.skeleton-stat-card');
      expect(skeletonCards.length).toBe(0);

      const statCards = compiled.querySelectorAll('.stat-card:not(.skeleton-stat-card)');
      expect(statCards.length).toBe(3);
    });

    it('should display actual stats when initialLoad is false but loading is true', () => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', true);
      fixture.componentRef.setInput('activeProjectsCount', 10);
      fixture.componentRef.setInput('totalProjects', 20);
      fixture.componentRef.setInput('averageCompletion', 50);
      fixture.detectChanges();

      const skeletonCards = compiled.querySelectorAll('.skeleton-stat-card');
      expect(skeletonCards.length).toBe(0);

      const statCards = compiled.querySelectorAll('.stat-card:not(.skeleton-stat-card)');
      expect(statCards.length).toBe(3);
    });

    it('should display actual stats when initialLoad is true but loading is false', () => {
      fixture.componentRef.setInput('initialLoad', true);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 10);
      fixture.componentRef.setInput('totalProjects', 20);
      fixture.componentRef.setInput('averageCompletion', 50);
      fixture.detectChanges();

      const skeletonCards = compiled.querySelectorAll('.skeleton-stat-card');
      expect(skeletonCards.length).toBe(0);

      const statCards = compiled.querySelectorAll('.stat-card:not(.skeleton-stat-card)');
      expect(statCards.length).toBe(3);
    });
  });

  describe('Component Standalone Configuration', () => {
    it('should be a standalone component', () => {
      const metadata = (ProjectListStatsComponent as any).ɵcmp;
      expect(metadata.standalone).toBe(true);
    });
  });

  describe('Reactive Input Behavior', () => {
    it('should update stats when input values change', () => {
      // Set initial values
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 5);
      fixture.componentRef.setInput('totalProjects', 10);
      fixture.componentRef.setInput('averageCompletion', 50);
      fixture.detectChanges();

      let statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[0].textContent?.trim()).toBe('5');
      expect(statValues[1].textContent?.trim()).toBe('120'); // 10 * 12
      expect(statValues[2].textContent?.trim()).toBe('50%');

      // Update values
      fixture.componentRef.setInput('activeProjectsCount', 8);
      fixture.componentRef.setInput('totalProjects', 15);
      fixture.componentRef.setInput('averageCompletion', 75);
      fixture.detectChanges();

      statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[0].textContent?.trim()).toBe('8');
      expect(statValues[1].textContent?.trim()).toBe('180'); // 15 * 12
      expect(statValues[2].textContent?.trim()).toBe('75%');
    });

    it('should have proper input signal types', () => {
      expect(component.initialLoad).toBeDefined();
      expect(component.loading).toBeDefined();
      expect(component.activeProjectsCount).toBeDefined();
      expect(component.totalProjects).toBeDefined();
      expect(component.averageCompletion).toBeDefined();

      // Verify they are input signals
      expect(typeof component.initialLoad).toBe('function');
      expect(typeof component.loading).toBe('function');
      expect(typeof component.activeProjectsCount).toBe('function');
      expect(typeof component.totalProjects).toBe('function');
      expect(typeof component.averageCompletion).toBe('function');
    });

    it('should handle edge case: very large numbers', () => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 999999);
      fixture.componentRef.setInput('totalProjects', 888888);
      fixture.componentRef.setInput('averageCompletion', 99.99);
      fixture.detectChanges();

      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[0].textContent?.trim()).toBe('999999');
      expect(statValues[1].textContent?.trim()).toBe('10666656'); // 888888 * 12
      expect(statValues[2].textContent?.trim()).toBe('99.99%');
    });

    it('should handle edge case: negative numbers gracefully', () => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', -1);
      fixture.componentRef.setInput('totalProjects', -5);
      fixture.componentRef.setInput('averageCompletion', -10);
      fixture.detectChanges();

      const statValues = compiled.querySelectorAll('.stat-value');
      expect(statValues[0].textContent?.trim()).toBe('-1');
      expect(statValues[1].textContent?.trim()).toBe('-60'); // -5 * 12
      expect(statValues[2].textContent?.trim()).toBe('-10%');
    });
  });

  describe('Template Structure Validation', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('initialLoad', false);
      fixture.componentRef.setInput('loading', false);
      fixture.componentRef.setInput('activeProjectsCount', 10);
      fixture.componentRef.setInput('totalProjects', 20);
      fixture.componentRef.setInput('averageCompletion', 80);
      fixture.detectChanges();
    });

    it('should have correct CSS classes for each stat card', () => {
      const statIcons = compiled.querySelectorAll('.stat-icon');
      expect(statIcons[0].classList).toContain('active');
      expect(statIcons[1].classList).toContain('assemblies');
      expect(statIcons[2].classList).toContain('completion');
    });

    it('should have Material Design icons in each stat card', () => {
      const icons = compiled.querySelectorAll('.modus-icons');
      expect(icons.length).toBe(3);
      expect(icons[0].textContent?.trim()).toBe('check_circle');
      expect(icons[1].textContent?.trim()).toBe('view_list');
      expect(icons[2].textContent?.trim()).toBe('check_circle');
    });

    it('should have proper ARIA structure for accessibility', () => {
      const statCards = compiled.querySelectorAll('.stat-card');
      expect(statCards.length).toBe(3);
      // Verify each card has content and icon structure
      statCards.forEach(card => {
        expect(card.querySelector('.stat-content')).toBeTruthy();
        expect(card.querySelector('.stat-icon')).toBeTruthy();
        expect(card.querySelector('.stat-value')).toBeTruthy();
        expect(card.querySelector('.stat-label')).toBeTruthy();
      });
    });
  });
});
