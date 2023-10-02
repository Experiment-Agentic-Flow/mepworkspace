import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { MEPAppliedResultFilterComponent } from './mep-applied-result-filter.component';

describe('MEPAppliedResultFilterComponent', () => {
  let component: MEPAppliedResultFilterComponent;
  let fixture: ComponentFixture<MEPAppliedResultFilterComponent>;
  let dxGridSpy: jasmine.SpyObj<any>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [MEPAppliedResultFilterComponent, MockComponent(ChipComponent)],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
    component = fixture.componentInstance;
    component.gridOptions = <any>{
      onOptionChanged: () => {}
    };

    dxGridSpy = jasmine.createSpyObj('dxDataGridComponent', ['setHost']);
    dxGridSpy.instance = {
      columnOption: () => {},
      refresh: () => {},
      clearFilter: () => {},
      getVisibleColumns: () => {},
      getDataSource() {
        return {
          store: () => ({
            load: () => Promise.resolve([]),
          }),
        };
      },
    };
    component.gridInstance = dxGridSpy.instance;

    component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Chip Component', () => {
    it('should set filter id', () => {
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.id).toEqual('1');
    });

    it('should show filter text', () => {
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.text).toEqual('manufacturer1');
    });

    it('should show clear button by default', () => {
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeTruthy();
    });

    it('should show default background color if custom config not provided', () => {
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.backgroundColor).toEqual('#CBCDD6');
    });

    it('should show default text color if custom config not provided', () => {
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.color).toEqual('#363545');
    });

    it('should show clear button when custom config showChipClearbutton set to true', () => {
      fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { showChipClearButton: true };
      component.gridOptions = <any>{
        onOptionChanged: () => {}
      };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeTruthy();
    });

    it('should not show clear button when custom config showChipClearbutton set to false', () => {
      fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { showChipClearButton: false };
      component.gridOptions = <any>{
        onOptionChanged: () => {}
      };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeFalsy();
    });

    it('should show custom background color if custom config chipBackgroundColor is set', () => {
      fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { chipBackgroundColor: '#FFFFFF' };
      component.gridOptions = <any>{
        onOptionChanged: () => {}
      };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.backgroundColor).toEqual('#FFFFFF');
    });

    it('should show default text color if custom config chipTextColor is set', () => {
      fixture = TestBed.createComponent(MEPAppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { chipTextColor: '#FFFFFF' };
      component.gridOptions = <any>{
        onOptionChanged: () => {}
      };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.color).toEqual('#FFFFFF');
    });
  });
});
