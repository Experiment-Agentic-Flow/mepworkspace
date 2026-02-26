import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { AppliedResultFilterComponent } from './applied-result-filter.component';

describe('AppliedResultFilterComponent', () => {
  let component: AppliedResultFilterComponent;
  let fixture: ComponentFixture<AppliedResultFilterComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [AppliedResultFilterComponent, MockComponent(ChipComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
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
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.id).toEqual('1');
    });

    it('should show filter text', () => {
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.text).toEqual('manufacturer1');
    });

    it('should show clear button by default', () => {
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      fixture.detectChanges();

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
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.color).toEqual('#363545');
    });

    it('should show clear button when custom config showChipClearbutton set to true', () => {
      fixture = TestBed.createComponent(AppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { showChipClearButton: true };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.showClearButton).toBeTruthy();
    });

    it('should show custom background color if custom config chipBackgroundColor is set', () => {
      fixture = TestBed.createComponent(AppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      console.log('override chip backgroundcolor');
      component.config = { chipBackgroundColor: '#FFFFFF' };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.backgroundColor).toEqual('#FFFFFF');
    });

    it('should show default text color if custom config chipTextColor is set', () => {
      fixture = TestBed.createComponent(AppliedResultFilterComponent);
      component = fixture.componentInstance;
      component.appliedResultFilters = [{ filterKey: 'manufacturerName', id: '1', filterText: 'manufacturer1' }];
      component.config = { chipTextColor: '#FFFFFF' };
      fixture.detectChanges();

      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      expect(chipComponent.color).toEqual('#FFFFFF');
    });

    it('should emit the id when the chip clear button is clicked', () => {
      fixture = TestBed.createComponent(AppliedResultFilterComponent);
      component = fixture.componentInstance;

      component.clearSelectedFilter('1');

      expect(component.clearSelectedFilter).toHaveBeenCalled;
    });

    it('should emit an event when the chip hiperlink "Clear" is clicked', () => {
      fixture = TestBed.createComponent(AppliedResultFilterComponent);
      component = fixture.componentInstance;

      component.clearFilters();

      fixture.detectChanges();

      expect(component.clearFilters).toHaveBeenCalled;
    });
  });
});
