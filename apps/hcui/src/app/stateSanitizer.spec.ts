import { stateSanitizer } from './stateSanitizer';

it('should sanitize the state objects', () => {
  const originalState = {
    customer: {
      list: true,
    },
    estimates: {
      allEstimatesInfo: true,
    },
    drawings: {
      scales: true,
    },
    workBreakdownStructures: {
      customerTrees: true,
      wbsReferenceDataList: true,
    },
    annotations: {
      annotationGroups: true,
    },
    scales: {
      scales: true,
    },
    styles: {
      companyStyles: true,
      jobStyles: true,
    },
    applicationSettings: {
      companyDetails: {
        id: '123',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        companyLogoDetails: {
          spaceId: 'space1',
          folderId: 'folder1',
          fileId: 'file1',
          fileContent:
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          fileName: 'logo.png',
          mimeType: 'image/png',
        },
      },
    },
  };
  const result = {
    customer: {
      list: undefined,
    },
    estimates: {
      allEstimatesInfo: undefined,
    },
    drawings: {
      scales: undefined,
    },
    workBreakdownStructures: {
      customerTrees: undefined,
      wbsReferenceDataList: undefined,
    },
    annotations: {
      annotationGroups: undefined,
    },
    scales: {
      scales: undefined,
    },
    styles: {
      companyStyles: undefined,
      jobStyles: undefined,
    },
    applicationSettings: {
      companyDetails: {
        id: '123',
        tenant: 'test-tenant',
        companyName: 'Test Company',
        companyLogoDetails: {
          spaceId: 'space1',
          folderId: 'folder1',
          fileId: 'file1',
          fileContent: '<base64 data omitted for display>',
          fileName: 'logo.png',
          mimeType: 'image/png',
        },
      },
    },
  };

  const sanitizeState = stateSanitizer(originalState);
  expect(sanitizeState).toEqual(expect.objectContaining(result));
});

it('should handle companyDetails without logo', () => {
  const originalState = {
    applicationSettings: {
      companyDetails: {
        id: '456',
        tenant: 'test-tenant',
        companyName: 'Test Company Without Logo',
      },
    },
  };

  const sanitizeState = stateSanitizer(originalState);
  expect(sanitizeState.applicationSettings.companyDetails).toEqual({
    id: '456',
    tenant: 'test-tenant',
    companyName: 'Test Company Without Logo',
    companyLogoDetails: undefined,
  });
});

it('should handle missing applicationSettings', () => {
  const originalState = {
    customer: {
      list: true,
    },
  };

  const sanitizeState = stateSanitizer(originalState);
  expect(sanitizeState.applicationSettings).toEqual({
    companyDetails: undefined,
  });
});
