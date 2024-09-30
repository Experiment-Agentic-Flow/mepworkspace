import { Injectable, TemplateRef, ViewContainerRef } from '@angular/core';
import dxDataGrid from 'devextreme/ui/data_grid';

@Injectable({
  providedIn: 'root',
})
export class MEPGridHelperService {
  constructor() {}

  public replaceNoDataElement(
    gridInstance: dxDataGrid,
    viewContainerRef: ViewContainerRef,
    templateToAdd: TemplateRef<any>
  ) {
    const noDataSpan = gridInstance?.element().querySelector('.dx-datagrid-nodata');
    noDataSpan.classList.remove('dx-hidden');
    noDataSpan.innerHTML = '';

    const view = viewContainerRef.createEmbeddedView(templateToAdd);

    //Append the template content to the specified element
    view.rootNodes.forEach((node) => {
      noDataSpan.appendChild(node);
    });
  }
}
