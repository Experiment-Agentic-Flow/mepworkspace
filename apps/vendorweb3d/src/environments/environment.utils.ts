export const getWindowHostname = (): string => {
  return typeof window !== 'undefined' ? window.location?.hostname || '' : '';
};
