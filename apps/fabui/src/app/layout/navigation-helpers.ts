export const isNavLinkActive = (currentUrl: string, href: string): boolean => {
  if (!href || href === '#') {
    return false;
  }

  const urlWithoutQuery = (currentUrl || '').split('?')[0];

  if (href === '/' || href === '/home') {
    return urlWithoutQuery === '/' || urlWithoutQuery === '/home';
  }

  const normalizedHref = href.replace(/\/$/, '');
  const normalizedUrl = urlWithoutQuery.replace(/\/$/, '');

  if (normalizedUrl === normalizedHref) {
    return true;
  }

  return normalizedUrl.startsWith(normalizedHref + '/');
};
