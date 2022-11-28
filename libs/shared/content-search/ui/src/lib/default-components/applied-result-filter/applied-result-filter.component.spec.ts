import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { AppliedResultFilterComponent } from './applied-result-filter.component';

describe('AppliedResultFilterComponent', () => {
  let component: AppliedResultFilterComponent;
  let fixture: ComponentFixture<AppliedResultFilterComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AppliedResultFilterComponent, MockComponent(ChipComponent)],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppliedResultFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Chip Component', () => {
    it('should set filter id', () => {
      component.appliedResultFilters = [
        { filterCategory: 'manufacturerName', filterId: '1', filterValue: 'manufacturer1' },
      ];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.id).toEqual('1');
    });

    it('should show filter text', () => {
      component.appliedResultFilters = [
        { filterCategory: 'manufacturerName', filterId: '1', filterValue: 'manufacturer1' },
      ];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.text).toEqual('manufacturer1');
    });

    it('should not show clear button by default', () => {
      component.appliedResultFilters = [
        { filterCategory: 'manufacturerName', filterId: '1', filterValue: 'manufacturer1' },
      ];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeFalsy();
    });

    it('should show default background color if custom config not provided', () => {
      component.appliedResultFilters = [
        { filterCategory: 'manufacturerName', filterId: '1', filterValue: 'manufacturer1' },
      ];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.backgroundColor).toEqual('#CBCDD6');
    });

    it('should show default text color if custom config not provided', () => {
      component.appliedResultFilters = [
        { filterCategory: 'manufacturerName', filterId: '1', filterValue: 'manufacturer1' },
      ];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.color).toEqual('#363545');
    });

    it('should show clear button when custom config showChipClearbutton set to true', () => {
      component.appliedResultFilters = [
        { filterCategory: 'manufacturerName', filterId: '1', filterValue: 'manufacturer1' },
      ];
      component.config = { showChipClearButton: true };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeTruthy();
    });

    it('should show custom background color if custom config chipBackgroundColor is set', () => {
      component.appliedResultFilters = [
        { filterCategory: 'manufacturerName', filterId: '1', filterValue: 'manufacturer1' },
      ];
      component.config = { chipBackgroundColor: '#FFFFFF' };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.backgroundColor).toEqual('#FFFFFF');
    });

    it('should show default text color if custom config chipTextColor is set', () => {
      component.appliedResultFilters = [
        { filterCategory: 'manufacturerName', filterId: '1', filterValue: 'manufacturer1' },
      ];
      component.config = { chipTextColor: '#FFFFFF' };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.color).toEqual('#FFFFFF');
    });
  });
});
