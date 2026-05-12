import { Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { BulkEditFacade, BulkEditGridOptions, DisplayableViewLoad } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { BulkEditGridComponent } from '../bulkedit-grid/bulkedit-grid.component';

@Component({
  selector: 'ed-bulkedit-load',
  imports: [CommonModule, BulkEditGridComponent],
  templateUrl: './bulkedit-load.component.html',
  styleUrl: './bulkedit-load.component.scss',
})
export class BulkEditLoadComponent implements OnInit {
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);

  private get projectId(): string {
    return this.route.parent?.snapshot.paramMap.get('projectId') ?? '';
  }

  readonly gridDataSource = computed(() =>
    this.bulkEditFacade.bulkLoadsSignal().map((load) => {
      const displayable = load as DisplayableViewLoad;
      return {
        id: load.id ?? '',
        name: load.name ?? '',
        description: load.description ?? '',

        loadTypeId: load.loadType?.id ?? null,
        loadTypeDisplayName: displayable.descriptionDisplayName ?? '',

        isDomesticLighting: load.loadType?.isDomesticLighting ?? null,
        lengthToFirstFitting: load.loadType?.lengthToFirstFitting ?? null,
        socketIsForSpecificEquipment: load.loadType?.socketIsForSpecificEquipment ?? null,
        socketUsedByInstructedOrSkilledPerson: load.loadType?.socketUsedByInstructedOrSkilledPerson ?? null,
        socketUsedUnderSupervision: load.loadType?.socketUsedUnderSupervision ?? null,
        socketNotInDwelling: load.loadType?.socketNotInDwelling ?? null,

        connectionType: load.connectionType ?? null,
        connectionTypeDisplay: displayable.connectionTypeDisplayName ?? '',

        designCurrent: load.loading?.current ?? null,
        powerFactor: load.loading?.powerFactor ?? null,
        thirdHarmonic: load.loading?.thirdHarmonic ?? null,
      };
    })
  );

  readonly gridOptions: BulkEditGridOptions = {
    keyExpr: 'id',
     paging: {
      enabled: true,
    },
    editing: {
      mode: 'cell',
      allowUpdating: true,
    },
    selection: {
      mode: 'multiple',
    },
    scrolling: {
      showScrollbar: 'never', 
    },
    height: '100%', 
    columns: [
      {
        dataField: 'name',
        caption: 'Name',
        dataType: 'string',
        allowEditing: false,
        width: 120,
        minWidth: 100,
        sortOrder: 'asc',
        sortIndex: 0,
      },
      {
        dataField: 'description',
        caption: 'Description',
        dataType: 'string',
        allowEditing: false,
        width: 130,
        minWidth: 120,
      },
      {
        dataField: 'loadTypeId',
        caption: 'Load Type',
        allowEditing: false,
        width: 200,
        minWidth: 150,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => rowData.loadTypeDisplayName || '',
      },
      {
        dataField: 'isDomesticLighting',
        caption: 'Domestic Lighting',
        allowEditing: false,
        width: 90,
        minWidth: 70,
        cssClass: 'narrow-column-header',
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'lengthToFirstFitting',
        caption: 'Length to First Fitting (m)',
        dataType: 'number',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 90,
        minWidth: 70,
      },
      {
        dataField: 'socketIsForSpecificEquipment',
        caption: 'Socket for Specific Equipment',
        allowEditing: false,
        width: 90,
        minWidth: 70,
        cssClass: 'narrow-column-header',
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'socketUsedByInstructedOrSkilledPerson',
        caption: 'Socket — Instructed/Skilled Person',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 90,
        minWidth: 70,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'socketUsedUnderSupervision',
        caption: 'Socket Under Supervision',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 90,
        minWidth: 70,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'socketNotInDwelling',
        caption: 'Socket Not in Dwelling',
        cssClass: 'narrow-column-header',
        allowEditing: false,
        width: 90,
        minWidth: 70,
        lookup: {
          dataSource: [
            { value: true, text: 'Yes' },
            { value: false, text: 'No' },
          ],
          valueExpr: 'value',
          displayExpr: 'text',
        },
      },
      {
        dataField: 'connectionType',
        caption: 'Connection Type',
        allowEditing: false,
        width: 200,
        minWidth: 150,
        lookup: {
          dataSource: [],
          valueExpr: 'value',
          displayExpr: 'description',
        },
        calculateDisplayValue: (rowData: any) => rowData.connectionTypeDisplay || '',
      },
      { dataField: 'designCurrent', caption: 'Design Current (A)', dataType: 'number', allowEditing: false, width: 150, minWidth: 130 },
      { dataField: 'powerFactor',   caption: 'Power Factor',        dataType: 'number', allowEditing: false, width: 110, minWidth: 90  },
      { dataField: 'thirdHarmonic', caption: 'Third Harmonic (%)',   dataType: 'number', allowEditing: false, width: 140, minWidth: 120 },
    ],
  };

  ngOnInit(): void {
    this.gridOptions.width = this.gridOptions.columns
      .reduce((sum, col) => sum + ((col.width as number) ?? 100), 0) + 70; // 70 is for checkbox column which is 50 and 20 for last column in order not to clip it

    const projectId = this.projectId;
    if (projectId) {
      this.bulkEditFacade.getBulkLoads(projectId);
    }
  }
}
