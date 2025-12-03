import { Injectable, Type } from '@angular/core';
import { MEPColumnOptions } from '../options/column-options';
import { MEPExtensionMethods } from '../extensions/extension-methods';
import { ContentHostDirective } from '../templates/content-host.directive';

@Injectable()
export class CustomCellTemplateLoaderService {
  constructor() {}

  private loadColumnsCellTemplates(
    columns: any[],
    customCellTemplates: { templateName: string; component: Type<any> }[]
  ) {
    columns.forEach((column) => {
      if (column.columns) {
        this.loadColumnsCellTemplates(column.columns, customCellTemplates);
      }
      if (column.customCellTemplate) {
        customCellTemplates.push(column.customCellTemplate);
        column.cellTemplate = <any>column.customCellTemplate.templateName;
      }
      if (column.customEditCellTemplate) {
        customCellTemplates.push(column.customEditCellTemplate);
        column.editCellTemplate = <any>column.customEditCellTemplate.templateName;
      }
      if (column.customHeaderCellTemplate) {
        customCellTemplates.push(column.customHeaderCellTemplate);
        column.headerCellTemplate = <any>column.customHeaderCellTemplate.templateName;
      }
      if (column.customGroupCellTemplate) {
        customCellTemplates.push(column.customGroupCellTemplate);
        column.groupCellTemplate = <any>column.customGroupCellTemplate.templateName;
      }
    });
  }

  /**
   * Dynamically load any custom templates defined in the specified column options and set
   * the appropriate cellTemplate name to match that of the custom template.
   */
  public loadCustomCellTemplates(
    columns: MEPColumnOptions[],
    extensionMethods: MEPExtensionMethods,
    templateHost: ContentHostDirective
  ) {
    const customCellTemplates: { templateName: string; component: Type<any> }[] = [];
    const customCellTemplateComponents = [];

    this.loadColumnsCellTemplates(columns, customCellTemplates);

    const templateViewContainerRef = templateHost.viewContainerRef;
    templateViewContainerRef.clear();
    customCellTemplates.forEach((template) => {
      const component = templateViewContainerRef.createComponent(template.component);
      component.instance.extensionMethods = extensionMethods;
      customCellTemplateComponents.push(component);
    });
    return customCellTemplateComponents;
  }
}
