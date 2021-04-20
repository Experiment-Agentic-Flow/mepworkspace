
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ManageWorkBreakdownsComponent } from './manage-work-breakdowns.component';
import { WbsFacade } from 'libs/hcui/wbs/data-access/src/lib/+state/wbs.facade';
import { of } from 'rxjs';

describe('ManageWorkBreakdownsComponent', () => {
  let component: ManageWorkBreakdownsComponent;
  let fixture: ComponentFixture<ManageWorkBreakdownsComponent>;

  const wbsFacadeStub = <any>{
    customerWbsNodes$: of(),
    toggleManageWbsSlider() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [ ManageWorkBreakdownsComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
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

  it('onCancel() should call toggleManageWbsSlider with false', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const toggleManageWbsSliderSpy = spyOn(wbsFacade, 'toggleManageWbsSlider');

    component.onCancel()
    expect(toggleManageWbsSliderSpy).toHaveBeenCalledWith(false);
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
