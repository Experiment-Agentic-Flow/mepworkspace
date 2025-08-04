import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsTagSelectCellTemplateComponent } from './wbs-tag-select-cell-template.component';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { MockModule, MockService } from 'ng-mocks';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { signal } from '@angular/core';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { DxTemplateModule } from 'devextreme-angular';

describe('WbsTagSelectCellTemplateComponent', () => {
  let component: WbsTagSelectCellTemplateComponent;
  let fixture: ComponentFixture<WbsTagSelectCellTemplateComponent>;

  let hcuiWbsApi: HcuiWbsApi;

  beforeEach(async () => {
    hcuiWbsApi = MockService(HcuiWbsApi, {
      selectedTags: signal<WbsNodeExtended[]>([]),
    });

    await TestBed.configureTestingModule({
      imports: [
        WbsTagSelectCellTemplateComponent,
        MockModule(DxTemplateModule),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: HcuiWbsApi, useValue: hcuiWbsApi }],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(WbsTagSelectCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should get wbsTree', () => {
    createComponent();
    const wbsNodeExtended = { treeId: '1', treeName: 'test' } as WbsNodeExtended;
    
    jest.spyOn(hcuiWbsApi, 'selectedTags').mockReturnValue([wbsNodeExtended]);

    expect(component.wbsTree()).toEqual({ id: '1', name: 'test' });
  });

  it('onWbsTagSelectionChanged should call setValue() method on dx grid when a node is selected', () => {
    const translocoService = TestBed.inject(TranslocoService);

    const wbsNodeExtended = { treeId: '1', treeName: 'test', forestId: 'forest1', id: 'id1', nodeName: 'node1' } as WbsNodeExtended;
    const cellInfo = {
      column: {
        dataField: 'workBreakdown2',
      },
      setValue: () => {},
    } as any;

    const setValueSpy = jest.spyOn(cellInfo, 'setValue');
    jest.spyOn(translocoService, 'translate').mockReturnValue('workBreakdown2');

    const expectedResult = {
      isUpdated: true,
      key: 'workBreakdown2',
      categoryName: 'workBreakdown2',
      nodeId: 'id1',
      value: 'node1',
      forestId: 'forest1',
      treeId: '1',
    }

    createComponent();
    
    component.onWbsTagSelectionChanged(wbsNodeExtended, cellInfo);

    expect(setValueSpy).toHaveBeenCalledWith(expectedResult);
  });
});
