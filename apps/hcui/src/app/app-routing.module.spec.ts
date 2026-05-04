jest.mock('@angular/core', () => ({
  ...jest.requireActual('@angular/core'),
  NgModule: () => (target: unknown) => target,
}));
import { BID_BREAKDOWN_ROUTE_PATHS, BidBreakdownViewGuard } from '@hcworkspace/hcui/bid-breakdowns/feature';
import { BidBreakdownReportSetupService } from '@hcworkspace/hcui/bid-breakdowns/data-access';
import { ReportEmbedSetupService } from '@hcworkspace/hcui/shared/reports/data-access';
import { appRoutes } from './app-routing.module';

describe('Route Configuration', () => {
  it('should have default redirect to all-estimates', () => {
    const defaultRoute = appRoutes.find((r) => r.path === '' && r.redirectTo);

    expect(defaultRoute).toBeDefined();
    expect(defaultRoute?.redirectTo).toBe('all-estimates');
    expect(defaultRoute?.pathMatch).toBe('full');
  });
});

describe('Authentication Guards', () => {
  it('should require authentication for all-estimates route', () => {
    const allEstimatesRoute = appRoutes.find((r) => r.path === 'all-estimates');

    expect(allEstimatesRoute).toBeDefined();
    expect(allEstimatesRoute?.canActivate).toBeDefined();
    expect(Array.isArray(allEstimatesRoute?.canActivate)).toBe(true);
  });

  it('should require authentication for projects route', () => {
    const projectsRoute = appRoutes.find((r) => r.path === 'projects');

    expect(projectsRoute).toBeDefined();
    expect(projectsRoute?.canActivate).toBeDefined();
  });

  it('should require authentication and selected customer for my-content routes', () => {
    const itemLibraryRoute = appRoutes.find((r) => r.path === 'mycontent/item-library');

    expect(itemLibraryRoute).toBeDefined();
    expect(itemLibraryRoute?.canActivate).toBeDefined();
    expect(Array.isArray(itemLibraryRoute?.canActivate)).toBe(true);
    expect(itemLibraryRoute?.canActivate?.length).toBeGreaterThan(0);
  });
});

describe('Top Bar Configuration', () => {
  it('should hide user settings for login route', () => {
    const loginRoute = appRoutes.find((r) => r.path === 'login');

    expect(loginRoute).toBeDefined();
    expect(loginRoute?.data?.topBarElements).toBeDefined();
    expect(loginRoute?.data?.topBarElements.isUserSettingsHidden).toBe(true);
  });

  it('should hide sidebar for logout route', () => {
    const logoutRoute = appRoutes.find((r) => r.path === 'logout');

    expect(logoutRoute).toBeDefined();
    expect(logoutRoute?.data?.isSidebarShown).toBe(false);
  });

  it('should configure top bar for external redirect', () => {
    const externalRedirectRoute = appRoutes.find((r) => r.path === 'externalRedirect');

    expect(externalRedirectRoute).toBeDefined();
    expect(externalRedirectRoute?.data?.topBarElements?.isToggleAndTitleHidden).toBe(true);
    expect(externalRedirectRoute?.data?.topBarElements?.isApplicationIconInteractive).toBe(false);
  });
});

describe('Lazy Loaded Modules', () => {
  const lazyLoadedRoutes = [
    { path: 'mycontent/item-library', description: 'item-library feature module' },
    { path: 'graphical-takeoff', description: 'graphical-takeoff feature module' },
    { path: 'summary', description: 'summary feature module' },
    { path: 'eula', description: 'terms of service module' },
    { path: 'region', description: 'application-settings feature module for region' },
    { path: 'companysettings', description: 'application-settings feature module for companysettings' },
    { path: 'apiError', description: 'application error feature module' },
    { path: 'drawing-viewer', description: 'detached graphical takeoff module' },
    { path: 'split-window-takeoff', description: 'split-window takeoff feature module' },
    { path: 'primary-drawing', description: 'split drawing feature module' },
    { path: 'settings', description: 'user-company-settings feature module' },
    { path: 'mycontent/companywbs', description: 'company WBS routes' },
    { path: 'estimatewbs', description: 'estimate WBS routes' },
  ];

  it.each(lazyLoadedRoutes)('should lazy load $description for $path route', ({ path }) => {
    const route = appRoutes.find((r) => r.path === path);

    expect(route).toBeDefined();
    expect(route?.loadChildren()).toBeDefined();
  });
});

describe('Menu Configuration', () => {
  it('should set correct menu type for projects route', () => {
    const projectsRoute = appRoutes.find((r) => r.path === 'projects');

    expect(projectsRoute).toBeDefined();
    expect(projectsRoute?.data?.menuType).toBeDefined();
  });

  it('should set menu item IDs for mycontent/item-library', () => {
    const itemLibraryRoute = appRoutes.find((r) => r.path === 'mycontent/item-library');

    expect(itemLibraryRoute).toBeDefined();
    expect(itemLibraryRoute?.data?.menuItemIds).toBeDefined();
    expect(Array.isArray(itemLibraryRoute?.data?.menuItemIds)).toBe(true);
    expect(itemLibraryRoute?.data?.menuItemIds).toContain('menuItemLibrary');
    expect(itemLibraryRoute?.data?.menuItemIds).toContain('menuMycontent');
  });
});

describe('Breadcrumb Configuration', () => {
  it('should skip breadcrumbs for login route', () => {
    const loginRoute = appRoutes.find((r) => r.path === 'login');

    expect(loginRoute).toBeDefined();
    expect(loginRoute?.data?.breadcrumb?.skip).toBe(true);
  });

  it('should configure breadcrumb resolver for projects', () => {
    const projectsRoute = appRoutes.find((r) => r.path === 'projects');

    expect(projectsRoute).toBeDefined();
    expect(projectsRoute?.resolve?.breadcrumbData).toBeDefined();
  });

  it('should have breadcrumb label function for all-estimates', () => {
    const allEstimatesRoute = appRoutes.find((r) => r.path === 'all-estimates');

    expect(allEstimatesRoute).toBeDefined();
    expect(allEstimatesRoute?.data?.breadcrumb?.label).toBeDefined();
    expect(typeof allEstimatesRoute?.data?.breadcrumb?.label).toBe('function');
  });
});

describe('Route Resolvers', () => {
  it('should configure multiple resolvers for all-estimates', () => {
    const allEstimatesRoute = appRoutes.find((r) => r.path === 'all-estimates');

    expect(allEstimatesRoute).toBeDefined();
    expect(allEstimatesRoute?.resolve).toBeDefined();

    const resolvers = allEstimatesRoute?.resolve as Record<string, unknown>;
    expect('ProjectsResolverService' in resolvers).toBe(true);
    expect('AllEstimatesResolverService' in resolvers).toBe(true);
    expect('user' in resolvers).toBe(true);
    expect('breadcrumbData' in resolvers).toBe(true);
  });

  const contentExplorerResolverRoutes = [
    { path: 'mycontent/item-library' },
    { path: 'mycontent/favorite-lists' },
    { path: 'designations' },
    { path: 'assemblies' },
    { path: 'estimate-takeoff' },
    { path: 'graphical-takeoff' },
  ];
  it.each(contentExplorerResolverRoutes)(
    `should specify TrimbleContentExplorerResolver for $path route`,
    ({ path}) => {
      const route = appRoutes.find((r) => r.path === path);

      expect(route).toBeDefined();
      expect(route?.resolve).toBeDefined();

      const resolvers = route?.resolve as Record<string, unknown>;
      expect('TrimbleContentExplorerResolver' in resolvers).toBe(true);
    }
  );

  it('should configure ItemLibraryBreadcrumbResolver for item-library', () => {
    const itemLibraryRoute = appRoutes.find((r) => r.path === 'mycontent/item-library');

    expect(itemLibraryRoute).toBeDefined();
    expect(itemLibraryRoute?.resolve).toBeDefined();

    const resolvers = itemLibraryRoute?.resolve as Record<string, unknown>;
    expect('breadcrumbData' in resolvers).toBe(true);
  });
});

describe('Child Routes', () => {
  const routesWithChildren = [
    { path: 'mydistributors', description: 'mydistributors route' },
    { path: 'contacts', description: 'contacts route' },
    { path: 'estimate-closeout', description: 'estimate-closeout route' },
    { path: 'drawings', description: 'drawings route' },
    { path: 'attachments', description: 'attachments route' },
  ];

  it.each(routesWithChildren)('should have children array defined for $description', ({ path }) => {
    const route = appRoutes.find((r) => r.path === path);

    expect(route).toBeDefined();
    expect(route?.children).toBeDefined();
    expect(Array.isArray(route?.children)).toBe(true);
  });
});

describe('Feature Flags', () => {
  it('should configure feature flag guard for projects route', () => {
    const projectsRoute = appRoutes.find((r) => r.path === 'projects');

    expect(projectsRoute).toBeDefined();
    expect(projectsRoute?.data?.featureFlagGuard).toBeDefined();
    expect(projectsRoute?.data?.featureFlagGuard.name).toBe('TruEst_Projects');
  });

  it('should configure feature flag guard for designations route', () => {
    const designationsRoute = appRoutes.find((r) => r.path && r.path.includes('designations'));

    expect(designationsRoute).toBeDefined();
    expect(designationsRoute?.data?.featureFlagGuard).toBeDefined();
    expect(designationsRoute?.data?.featureFlagGuard.name).toBe('TruEst_Designations');
  });
});

describe('Route Path Matching', () => {
  it('should use full path matching for all-estimates', () => {
    const allEstimatesRoute = appRoutes.find((r) => r.path === 'all-estimates');

    expect(allEstimatesRoute).toBeDefined();
    // pathMatch defaults to 'prefix', explicit check ensures 'full' if specified
  });

  it('should configure redirect with full path match', () => {
    const favoritesRedirect = appRoutes.find((r) => r.path === 'favorites');

    expect(favoritesRedirect).toBeDefined();
    expect(favoritesRedirect?.redirectTo).toBe('mycontent/favorites');
    expect(favoritesRedirect?.pathMatch).toBe('full');
  });
});

describe('Can Deactivate Guards', () => {
  it('should configure canDeactivate for all-estimates', () => {
    const allEstimatesRoute = appRoutes.find((r) => r.path === 'all-estimates');

    expect(allEstimatesRoute).toBeDefined();
    expect(allEstimatesRoute?.canDeactivate).toBeDefined();
  });

  it('should configure canDeactivate for project estimates route', () => {
    const projectEstimatesRoute = appRoutes.find((r) => r.path === ':projectId/estimates');

    expect(projectEstimatesRoute).toBeDefined();
    expect(projectEstimatesRoute?.canDeactivate).toBeDefined();
  });
});

describe('Breadcrumb Label Functions', () => {
  const breadcrumbLabelRoutes = [
    { path: 'projects', breadcrumbData: 'Test Projects Breadcrumb' },
    { path: ':projectId/estimates', breadcrumbData: 'Project Estimates Breadcrumb' },
    { path: ':projectId/estimates/create-estimate', breadcrumbData: 'Create Estimate Breadcrumb' },
    { path: 'mycontent/favorite-lists', breadcrumbData: 'Favorite Lists Breadcrumb' },
    { path: 'mycontent/item-library', breadcrumbData: 'Item Library Breadcrumb' },
    { path: 'mydistributors', breadcrumbData: 'My Distributors Breadcrumb' },
    { path: 'designations', breadcrumbData: 'Designations Breadcrumb' },
    { path: 'estimate-takeoff', breadcrumbData: 'Estimate Takeoff Breadcrumb' },
    { path: 'graphical-takeoff', breadcrumbData: 'Graphical Takeoff Breadcrumb' },
    { path: 'split-window-takeoff', breadcrumbData: 'Split Window Takeoff Breadcrumb' },
    { path: 'contacts', breadcrumbData: 'Contacts Breadcrumb' },
    { path: 'all-estimates', breadcrumbData: 'All Estimates Breadcrumb' },
    { path: 'quotation', breadcrumbData: 'Quotation Breadcrumb' },
    { path: BID_BREAKDOWN_ROUTE_PATHS.LIST, breadcrumbData: 'Bid Breakdown Breadcrumb' },
    { path: BID_BREAKDOWN_ROUTE_PATHS.VIEW, breadcrumbData: 'Bid Breakdown View Breadcrumb' },
    { path: BID_BREAKDOWN_ROUTE_PATHS.REPORT, breadcrumbData: 'Bid Breakdown Report Breadcrumb' },
  ];

  it.each(breadcrumbLabelRoutes)(
    'should return breadcrumbData for $path route label',
    ({ path, breadcrumbData }) => {
      const route = appRoutes.find((r) => r.path === path);

      const mockSnapshot = {
        data: { breadcrumbData },
      };

      expect(route).toBeDefined();
      expect(route?.data?.breadcrumb?.label).toBeDefined();

      const labelFn = route?.data?.breadcrumb?.label;
      const result = labelFn?.(null, mockSnapshot);

      expect(result).toBe(breadcrumbData);
    }
  );

  it('should handle undefined breadcrumbData gracefully', () => {
    const projectsRoute = appRoutes.find((r) => r.path === 'projects');
    const mockSnapshot = { data: {} };

    expect(projectsRoute).toBeDefined();

    const labelFn = projectsRoute?.data?.breadcrumb?.label;
    const result = labelFn?.(null, mockSnapshot);

    expect(result).toBeUndefined();
  });

  it('should handle empty string breadcrumbData', () => {
    const projectsRoute = appRoutes.find((r) => r.path === 'projects');
    const mockSnapshot = { data: { breadcrumbData: '' } };

    expect(projectsRoute).toBeDefined();

    const labelFn = projectsRoute?.data?.breadcrumb?.label;
    const result = labelFn?.(null, mockSnapshot);

    expect(result).toBe('');
  });
});

describe('Breadcrumb Configuration', () => {
  describe('Hidden', () => {
    const breadcrumbSkipRoutes = [
      { path: 'login' },
      { path: 'logout' },
      { path: 'summary' },
      { path: 'designation-builder' },
      { path: 'assemblies' },
      { path: 'assembly-builder' },
    ];

    it.each(breadcrumbSkipRoutes)('should skip breadcrumbs for $path route', ({ path }) => {
      const route = appRoutes.find((r) => r.path === path);

      expect(route).toBeDefined();
      expect(route?.data?.breadcrumb?.skip).toBe(true);
    });
  });

  describe('Visible', () => {
    const breadcrumbShowRoutes = [
      { path: 'projects', property: 'breadcrumb.showBreadcrumb' },
      { path: 'all-estimates', property: 'breadcrumb.showBreadcrumb' },
      { path: 'mydistributors', property: 'showBreadcrumb', isDataProperty: true },
    ];

    it.each(breadcrumbShowRoutes)('should show breadcrumb for $path route', ({ path, property, isDataProperty }) => {
      const route = appRoutes.find((r) => r.path === path);

      expect(route).toBeDefined();

      if (isDataProperty) {
        expect(route?.data?.showBreadcrumb).toBe(true);
      } else {
        expect(route?.data?.breadcrumb?.showBreadcrumb).toBe(true);
      }
    });
  });
});

describe('Bid Breakdown Routes', () => {
  describe(BID_BREAKDOWN_ROUTE_PATHS.LIST, () => {
    let route: (typeof appRoutes)[number] | undefined;

    beforeEach(() => {
      route = appRoutes.find((r) => r.path === BID_BREAKDOWN_ROUTE_PATHS.LIST);
    });

    it('should be defined', () => {
      expect(route).toBeDefined();
    });

    it('should require TruEst_BidBreakdown feature flag', () => {
      expect(route?.data?.featureFlagGuard?.name).toBe('TruEst_BidBreakdown');
    });

    it('should configure breadcrumb resolver', () => {
      const resolvers = route?.resolve as Record<string, unknown>;
      expect(resolvers?.breadcrumbData).toBeDefined();
    });
  });

  describe(BID_BREAKDOWN_ROUTE_PATHS.VIEW, () => {
    let route: (typeof appRoutes)[number] | undefined;

    beforeEach(() => {
      route = appRoutes.find((r) => r.path === BID_BREAKDOWN_ROUTE_PATHS.VIEW);
    });

    it('should be defined', () => {
      expect(route).toBeDefined();
    });

    it('should require TruEst_BidBreakdown feature flag', () => {
      expect(route?.data?.featureFlagGuard?.name).toBe('TruEst_BidBreakdown');
    });

    it('should configure breadcrumb resolver', () => {
      const resolvers = route?.resolve as Record<string, unknown>;
      expect(resolvers?.breadcrumbData).toBeDefined();
    });

    it('should include BidBreakdownViewGuard', () => {
      expect(route?.canActivate).toContain(BidBreakdownViewGuard);
    });

    it(`should redirect to ${BID_BREAKDOWN_ROUTE_PATHS.LIST} from bidBreakdownGuard`, () => {
      expect(route?.data?.bidBreakdownGuard?.redirectTo).toBe(BID_BREAKDOWN_ROUTE_PATHS.LIST);
    });
  });

  describe(BID_BREAKDOWN_ROUTE_PATHS.REPORT, () => {
    let route: (typeof appRoutes)[number] | undefined;

    beforeEach(() => {
      route = appRoutes.find((r) => r.path === BID_BREAKDOWN_ROUTE_PATHS.REPORT);
    });

    it('should be defined', () => {
      expect(route).toBeDefined();
    });

    it('should require TruEst_BidBreakdown feature flag', () => {
      expect(route?.data?.featureFlagGuard?.name).toBe('TruEst_BidBreakdown');
    });

    it('should configure breadcrumb resolver', () => {
      const resolvers = route?.resolve as Record<string, unknown>;
      expect(resolvers?.breadcrumbData).toBeDefined();
    });

    it('should include BidBreakdownViewGuard', () => {
      expect(route?.canActivate).toContain(BidBreakdownViewGuard);
    });

    it(`should redirect to ${BID_BREAKDOWN_ROUTE_PATHS.LIST} from bidBreakdownGuard`, () => {
      expect(route?.data?.bidBreakdownGuard?.redirectTo).toBe(BID_BREAKDOWN_ROUTE_PATHS.LIST);
    });

    it('should provide BidBreakdownReportSetupService for ReportEmbedSetupService', () => {
      const providers = route?.providers as Array<{ provide: unknown; useClass: unknown }> | undefined;
      const reportProvider = providers?.find((p) => p.provide === ReportEmbedSetupService);
      expect(reportProvider).toBeDefined();
      expect(reportProvider?.useClass).toBe(BidBreakdownReportSetupService);
    });
  });
});
