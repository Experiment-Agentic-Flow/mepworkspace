export interface IFeatureToggle {
  [key: string]: boolean;
  PriceSummary: boolean;
  BreakdownFactor: boolean;
  TruEst_UKLicense: boolean;
  TruEst_Dev_SetCountLength: boolean;
  TruEst_ImportFavourites: boolean;
  TruEst_LC_AddersElevation: boolean;
  TruEst_LC_AutoCount: boolean;
  TruEst_AutomaticFittings: boolean;
  TruEst_HVAC: boolean;
  Twine_LaborRateTables: boolean;
  SX_DEV_Digital_Orders: boolean;
  SX_DEV_SendERP: boolean;
  SX_DEV_CreateBOM: boolean;
  SX_DistributorPortal: boolean;
  CSUI_ShowSiteUnderConstruction: boolean;
  LC_3dQuantityTakeoff: boolean;
  TruEst_LC_BranchLengthTakeoff: boolean;
  TruEst_Hvac_Dynamic_Forms: boolean;
  TruEst_DEV_EstimateLandingPage: boolean;
  TruEst_DEV_TopazPriceUpdate_Mock: boolean;
  TruEst_DEV_RecommendedProducts: boolean;
  TruEst_DEV_ShowSourceName: boolean;
  TruEst_Calculations_State_Machine: boolean;
  TruEst_Designations: boolean;
  TruEst_DEV_FaultToleranceUpdate: boolean;
  TruEst_DEV_FilterTopazResults: boolean;
  DEV_TruEst_Quotes: boolean;
  TruEst_Designations_AutoCreate: boolean;
  TruEst_DEV_Designations_AutoCreate_MR: boolean;
  C2F_Repair: boolean;
  
  // Corsa (FAB UI) Feature Flags - Projects Area
  Corsa_Projects_StatsCards: boolean;        // Project metrics dashboard (active projects, spools, completion)
  Corsa_Projects_FiltersToolbar: boolean;     // Filter toolbar with status, priority, sort, search
  Corsa_Projects_ViewToggle: boolean;         // Grid/List view mode toggle
  Corsa_Projects_AdvancedModal: boolean;      // Advanced project creation modal with tabs
  Corsa_Projects_EnhancedCards: boolean;      // Enhanced project cards with detailed info
  
  // Corsa (FAB UI) Feature Flags - Project Details Area
  Corsa_ProjectDetails_CorsaViews: boolean;      // Corsa Views tab with model groupings and work packages
  Corsa_ProjectDetails_ModelsTab: boolean;       // Models tab with file management and grid/list views
  Corsa_ProjectDetails_FilesTab: boolean;        // Files tab with Trimble Connect and ProjectSight file browsing
  Corsa_ProjectDetails_ViewToggle: boolean;      // Grid/List view toggle for model files
  Corsa_ProjectDetails_AdvancedFiltering: boolean; // Advanced filter toolbar (type, status, archived)
  Corsa_ProjectDetails_Sidebar: boolean;         // Project details information sidebar
  
  // Corsa (FAB UI) Feature Flags - Development/Test Components
  Corsa_Dev_TestPage1: boolean;                  // Mike test page 1: Page layout standards
  Corsa_Dev_TestPage2: boolean;                  // Mike test page 2: NgRx facade with data access
  Corsa_Dev_TestPage3: boolean;                  // Mike test page 3: Work package status chart (DevExtreme pie chart)
  Corsa_Dev_TestPage4: boolean;                  // Mike test page 4: Work packages data grid (DevExtreme grid)
  Corsa_Dev_TestPage5: boolean;                  // Mike test page 5: Dashboard with charts and progress indicators
}

export class FeatureToggleData implements IFeatureToggle {
  [key: string]: boolean;
  PriceSummary: boolean;
  BreakdownFactor: boolean;
  TruEst_UKLicense: boolean;
  TruEst_Dev_SetCountLength: boolean;
  TruEst_ImportFavourites: boolean;
  TruEst_LC_AddersElevation: boolean;
  TruEst_LC_AutoCount: boolean;
  TruEst_AutomaticFittings: boolean;
  LC_DebugTools: boolean;
  TruEst_HVAC: boolean;
  Twine_LaborRateTables: boolean;
  SX_DEV_Digital_Orders: boolean;
  SX_DEV_SendERP: boolean;
  SX_DEV_CreateBOM: boolean;
  SX_DistributorPortal: boolean;
  SX_SearchItemForBoms: boolean;
  SX_MyBomsGrid: boolean;
  SX_NewQuoteOrderUI: boolean;
  CSUI_ShowSiteUnderConstruction: boolean;
  LC_3dQuantityTakeoff: boolean;
  TruEst_LC_BranchLengthTakeoff: boolean;
  TruEst_Hvac_Dynamic_Forms: boolean;
  TruEst_DEV_EstimateLandingPage: boolean;
  TruEst_DEV_SaveEditedAssembly: boolean;
  TruEst_DEV_TopazPriceUpdate_Mock: boolean;
  TruEst_DEV_RecommendedProducts: boolean;
  TruEst_DEV_ShowSourceName: boolean;
  TruEst_Calculations_State_Machine: boolean;
  TruEst_Typicals: boolean;
  TruEst_DEV_CreateEstimateIssue: boolean;
  TruEst_Designations: boolean;
  TruEst_DEV_FaultToleranceUpdate: boolean;
  TruEst_DEV_FilterTopazResults: boolean;
  DEV_TruEst_Quotes: boolean;
  TruEst_Designations_AutoCreate: boolean;
  TruEst_DEV_Designations_AutoCreate_MR: boolean;
  C2F_Repair: boolean;
  
  // Corsa (FAB UI) Feature Flags - Projects Area
  Corsa_Projects_StatsCards: boolean;        // Project metrics dashboard (active projects, spools, completion)
  Corsa_Projects_FiltersToolbar: boolean;     // Filter toolbar with status, priority, sort, search
  Corsa_Projects_ViewToggle: boolean;         // Grid/List view mode toggle
  Corsa_Projects_AdvancedModal: boolean;      // Advanced project creation modal with tabs
  Corsa_Projects_EnhancedCards: boolean;      // Enhanced project cards with detailed info
  
  // Corsa (FAB UI) Feature Flags - Project Details Area
  Corsa_ProjectDetails_CorsaViews: boolean;      // Corsa Views tab with model groupings and work packages
  Corsa_ProjectDetails_ModelsTab: boolean;       // Models tab with file management and grid/list views
  Corsa_ProjectDetails_FilesTab: boolean;        // Files tab with Trimble Connect and ProjectSight file browsing
  Corsa_ProjectDetails_ViewToggle: boolean;      // Grid/List view toggle for model files
  Corsa_ProjectDetails_AdvancedFiltering: boolean; // Advanced filter toolbar (type, status, archived)
  Corsa_ProjectDetails_Sidebar: boolean;         // Project details information sidebar
  
  // Corsa (FAB UI) Feature Flags - Development/Test Components
  Corsa_Dev_TestPage1: boolean;                  // Mike test page 1: Page layout standards
  Corsa_Dev_TestPage2: boolean;                  // Mike test page 2: NgRx facade with data access
  Corsa_Dev_TestPage3: boolean;                  // Mike test page 3: Work package status chart (DevExtreme pie chart)
  Corsa_Dev_TestPage4: boolean;                  // Mike test page 4: Work packages data grid (DevExtreme grid)
  Corsa_Dev_TestPage5: boolean;                  // Mike test page 5: Dashboard with charts and progress indicators
}

export const initialFeatureData: FeatureToggleData = {
  PriceSummary: false,
  BreakdownFactor: false,
  TruEst_UKLicense: false,
  TruEst_Dev_SetCountLength: false,
  TruEst_ImportFavourites: false,
  TruEst_LC_AddersElevation: false,
  TruEst_LC_AutoCount: false,
  TruEst_AutomaticFittings: false,
  LC_DebugTools: false,
  TruEst_HVAC: false,
  Twine_LaborRateTables: false,
  SX_DEV_Digital_Orders: false,
  SX_DEV_SendERP: false,
  SX_DEV_CreateBOM: false,
  SX_DistributorPortal: false,
  SX_SearchItemForBoms: false,
  SX_MyBomsGrid: false,
  SX_NewQuoteOrderUI: false,
  CSUI_ShowSiteUnderConstruction: false,
  LC_3dQuantityTakeoff: false,
  TruEst_LC_BranchLengthTakeoff: false,
  TruEst_Hvac_Dynamic_Forms: false,
  TruEst_DEV_EstimateLandingPage: false,
  TruEst_DEV_SaveEditedAssembly: false,
  TruEst_DEV_TopazPriceUpdate_Mock: false,
  TruEst_DEV_RecommendedProducts: false,
  TruEst_DEV_ShowSourceName: false,
  TruEst_Calculations_State_Machine: false,
  TruEst_Typicals: false,
  TruEst_DEV_CreateEstimateIssue: false,
  TruEst_Designations: false,
  TruEst_DEV_FaultToleranceUpdate: false,
  TruEst_DEV_FilterTopazResults: false,
  DEV_TruEst_Quotes: false,
  TruEst_Designations_AutoCreate: false,
  TruEst_DEV_Designations_AutoCreate_MR: false,
  C2F_Repair: false,
  
  // Corsa (FAB UI) Feature Flags - Projects Area (controlled by Statsig at runtime)
  Corsa_Projects_StatsCards: false,           // Stats cards - enable via Statsig for testing/production
  Corsa_Projects_FiltersToolbar: false,       // Filters - enable via Statsig for testing/production
  Corsa_Projects_ViewToggle: false,           // View toggle - enable via Statsig for testing/production
  Corsa_Projects_AdvancedModal: false,        // Advanced modal - enable via Statsig for testing/production
  Corsa_Projects_EnhancedCards: false,        // Enhanced cards - enable via Statsig for testing/production
  
  // Corsa (FAB UI) Feature Flags - Project Details Area (controlled by Statsig at runtime)
  Corsa_ProjectDetails_CorsaViews: false,         // Corsa Views tab - enable via Statsig for testing/production
  Corsa_ProjectDetails_ModelsTab: false,          // Models tab - enable via Statsig for testing/production
  Corsa_ProjectDetails_FilesTab: false,           // Files tab - enable via Statsig for testing/production
  Corsa_ProjectDetails_ViewToggle: false,         // View toggle - enable via Statsig for testing/production
  Corsa_ProjectDetails_AdvancedFiltering: false,  // Advanced filtering - enable via Statsig for testing/production
  Corsa_ProjectDetails_Sidebar: false,            // Sidebar - enable via Statsig for testing/production
  
  // Corsa (FAB UI) Feature Flags - Development/Test Components (controlled by Statsig at runtime)
  Corsa_Dev_TestPage1: false,                     // Test page 1 - enable via Statsig for testing
  Corsa_Dev_TestPage2: false,                     // Test page 2 - enable via Statsig for testing
  Corsa_Dev_TestPage3: false,                     // Test page 3 - enable via Statsig for testing
  Corsa_Dev_TestPage4: false,                     // Test page 4 - enable via Statsig for testing
  Corsa_Dev_TestPage5: false                      // Test page 5 - enable via Statsig for testing
};
