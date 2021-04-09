import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ManageWorkBreakdownsComponent } from './manage-work-breakdowns.component';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';

describe('ManageWorkBreakdownsComponent', () => {
  let component: ManageWorkBreakdownsComponent;
  let fixture: ComponentFixture<ManageWorkBreakdownsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ ManageWorkBreakdownsComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageWorkBreakdownsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCancel() should emit onCancelManageWbs', () => {
    spyOn(component.cancelManageWbs, 'emit');
    component.onCancel()
    expect(component.cancelManageWbs.emit).toHaveBeenCalledTimes(1);
  });

  it('should set the grid options', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.gridOptions = <any>{
      editing: {
        mode: '',
      },
      scrolling: {
        showScrollbar: ''
      }
    };
    component.dataSource = <any>{};

    component.ngOnInit();

    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.scrolling.showScrollbar).toEqual('onHover');
    expect(component.gridOptions.editing.mode).toEqual('cell');
  });

  it('ngOnChanges() should call updateDataSource', () => {
    const updateDataSourceSpy = spyOn(component, 'updateDataSource');
    component.ngOnChanges()
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });
});
