export interface PdfViewerConfig {
  showBookmarkButton: boolean;
  showDownloadButton: boolean;
  showFindButton: boolean;
  showOpenFileButton: boolean;
  showPagingButtons: boolean;
  showPresentationModeButton: boolean;
  showPrintButton: boolean;
  showPropertiesButton: boolean;
  showSidebarButton: boolean;
  showZoomButtons: boolean;
  showSecondaryToolbarButton: boolean;
  showRotateButton: boolean;
  showBorders: boolean;
  useBrowserLocale: boolean;
  height: string;
  zoom: string;
  filenameForDownload: string;
}

export const defaultPdfViewerConfig: PdfViewerConfig = {
  showBookmarkButton: false,
  showDownloadButton: false,
  showFindButton: false,
  showOpenFileButton: false,
  showPagingButtons: false,
  showPresentationModeButton: false,
  showPrintButton: false,
  showPropertiesButton: false,
  showSidebarButton: false,
  showZoomButtons: false,
  showSecondaryToolbarButton: false,
  showRotateButton: false,
  showBorders: false,
  useBrowserLocale: true,
  zoom: 'auto',
  height: '75vh',
  filenameForDownload: 'Trimble Terms of Service',
};
