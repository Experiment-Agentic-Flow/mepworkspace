export class BreadcrumbItem {
  isItalic = false;

  constructor(
    public label: string,
    public route?: string,
    public clickEventArg?: any
  ) {}

  get isClickItem(): boolean {
    return this.route === undefined && this.clickEventArg !== undefined;
  }
  get isRouteItem(): boolean {
    return typeof this.route === 'string' && this.clickEventArg === undefined;
  }
  get isLabelItem(): boolean {
    return !this.route && !this.clickEventArg;
  }

  static createClickItem(label: string, clickArg: any): BreadcrumbItem {
    return new BreadcrumbItem(label, undefined, clickArg);
  }

  static createRouteItem(label: string, route: string): BreadcrumbItem {
    return new BreadcrumbItem(label, route);
  }

  static createLabelItem(label: string): BreadcrumbItem {
    return new BreadcrumbItem(label);
  }

  static createItalicLabelItem(label: string): BreadcrumbItem {
    const breadcrumb = new BreadcrumbItem(label);
    breadcrumb.isItalic = true;
    return breadcrumb;
  }
}
