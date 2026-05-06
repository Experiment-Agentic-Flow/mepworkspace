import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  HcuiTakeoffCoreFeatureModule,
  TakeoffPricingAndLaborComponent
} from '@hcworkspace/hcui/takeoff/core/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockModule, MockRender, MockService, ngMocks } from 'ng-mocks';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';
import { AssemblyEditorShellComponent } from './assembly-editor-shell.component';
import { AssemblyTotalPricingAndLaborComponent } from '../assembly-total-pricing-and-labor/assembly-total-pricing-and-labor.component';

describe('AssemblyEditorShellComponent', () => {
  let component: AssemblyEditorShellComponent;
  let fixture: ComponentFixture<AssemblyEditorShellComponent>;


  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [
        AssemblyEditorShellComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
    })
      .overrideComponent(AssemblyEditorShellComponent, {
        remove: {
          imports: [HcuiTakeoffCoreFeatureModule, AssemblyItemSearchComponent, AssemblyItemsGridComponent, AssemblyTotalPricingAndLaborComponent],
        },
        add: {
          imports: [
            MockModule(HcuiTakeoffCoreFeatureModule),
            MockComponent(AssemblyItemSearchComponent),
            MockComponent(AssemblyItemsGridComponent),
            MockComponent(AssemblyTotalPricingAndLaborComponent),
          ],
        },
      })
      .compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(AssemblyEditorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
  });

  describe('Projected header content', () => {
    it('should project header content into assembly-header slot', () => {
      const fixture = MockRender(
        `
          <mep-assembly-editor-shell>
            <div assembly-header data-testid="projected-header">Custom Header Content</div>
          </mep-assembly-editor-shell>
        `,
        {},
      );

      const projectedHeader = ngMocks.find('[data-testid="projected-header"]');

      expect(projectedHeader.nativeElement.textContent).toContain('Custom Header Content');
    });
  });

  describe('Assembly items', () => {
    it('should render assembly items grid component', () => {
      createComponent();

      const assemblyItemsComponent = fixture.debugElement.query(By.directive(AssemblyItemsGridComponent));

      expect(assemblyItemsComponent).toBeTruthy();
    });
  });

  describe('Assembly item search', () => {
    it('should initially hide the assembly item search', () => {
      createComponent();

      const searchComponent = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));

      expect(searchComponent).toBeNull();
    });

    it('should show assembly item search when add item is clicked', () => {
      createComponent();

      // Trigger the add item click
      const assemblyItemsComponent = fixture.debugElement.query(By.directive(AssemblyItemsGridComponent));
      assemblyItemsComponent.componentInstance.addItemClicked.emit();
      fixture.detectChanges();

      const searchComponent = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));

      expect(searchComponent).toBeTruthy();
    });

    it('should hide assembly item search when close event is emitted', () => {
      createComponent();

      // Show the search
      component.onAddAssemblyItemClicked();
      fixture.detectChanges();

      // Get the search component and emit its close event
      const searchComponent = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));
      searchComponent.componentInstance.closeAssemblyItemSearch.emit();
      fixture.detectChanges();

      // Verify it's now hidden
      const searchAfterClose = fixture.debugElement.query(By.directive(AssemblyItemSearchComponent));

      expect(searchAfterClose).toBeNull();
    });
  });

  describe('Pricing and labor', () => {
    it('should render total pricing and labor component', () => {
      createComponent();
      const pricingComponent = fixture.debugElement.query(By.directive(AssemblyTotalPricingAndLaborComponent));
      expect(pricingComponent).toBeTruthy();
    });
  });
});
