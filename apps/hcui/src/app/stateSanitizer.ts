export function stateSanitizer(state: any): any {
  return {
    ...state,
    customer: {
      ...state.customer,
      list: undefined,
    },
    estimates: {
      ...state.estimates,
      allEstimatesInfo: undefined,
    },
    drawings: {
      ...state.drawings,
      scales: undefined,
    },
    workBreakdownStructures: {
      ...state.workBreakdownStructures,
      customerTrees: undefined,
      wbsReferenceDataList: undefined,
    },
    annotations: {
      ...state.annotations,
      annotationGroups: undefined,
    },
    scales: {
      ...state.scales,
      scales: undefined,
    },
    styles: {
      ...state.styles,
      companyStyles: undefined,
      jobStyles: undefined,
    },
    symbolPoints: {
      ...state.symbolPoints,
      symbolPoints: undefined,
    },
    projects: {
      ...state.projects,
      projects: undefined,
    },
    assemblies: {
      ...state.assemblies,
      folders: undefined,
    },
    contentSearch: null,
    takeoffOrchestrator: {
      ...state.takeoffOrchestrator,
      takeoffResultInformation: null,
    },
    applicationSettings: {
      ...state.applicationSettings,
      companyDetails: state.applicationSettings?.companyDetails
        ? {
            ...state.applicationSettings.companyDetails,
            companyLogoDetails: state.applicationSettings.companyDetails.companyLogoDetails
              ? {
                  ...state.applicationSettings.companyDetails.companyLogoDetails,
                  fileContent: state.applicationSettings.companyDetails.companyLogoDetails.fileContent
                    ? '<base64 data omitted for display>'
                    : undefined,
                }
              : undefined,
          }
        : undefined,
    },
  };
}
