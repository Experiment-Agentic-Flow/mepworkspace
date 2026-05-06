import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import {
  SpecializedCategory,
  SpecializedItemContentType,
  SpecializedTakeoffStages,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { DxTreeListComponent } from 'devextreme-angular';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { MockService } from 'ng-mocks';
import { StageItemsComponent } from './stage-items.component';

validateDevExtremeLicense();
describe('StageItemsComponent', () => {
  let fixture: ComponentFixture<StageItemsComponent>;
  let component: StageItemsComponent;
  let assemblyFacadeMock : AssemblyFacade;

  beforeEach(async () => {
    jest.clearAllMocks();
    assemblyFacadeMock = MockService(AssemblyFacade, {
      specializedAccessoriesItems: signal([]),
      specializedWiringItems: signal([]),
    });

    await TestBed.configureTestingModule({
      imports: [StageItemsComponent],
      providers: [{ provide: AssemblyFacade, useValue: assemblyFacadeMock }],
    }).compileComponents();
  });

  function setup(): void {
    fixture = TestBed.createComponent(StageItemsComponent);
    component = fixture.componentInstance;
  }

  const resolveStageTreeList = () =>
    fixture.debugElement.query(By.css('[data-test-tree="stage-items"]')).injector.get(DxTreeListComponent);

  describe('tree configuration', () => {
    it('should bind datasource to stageItems signal when stage type is accessories', () => {
      const expectedItems = [
        {
          id: 'acc-1',
          contentType: SpecializedItemContentType.Item,
          description: 'Accessory item',
          category: AssemblyCategory.SpecializedAccessories as SpecializedCategory,
        },
      ];
      assemblyFacadeMock.specializedAccessoriesItems = signal(expectedItems);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      const treeList = resolveStageTreeList();

      expect(treeList.dataSource).toEqual(expectedItems);
    });

    it('should bind datasource to stageItems signal when stage type is wiring', () => {
      const expectedItems = [
        {
          id: 'wire-1',
          contentType: SpecializedItemContentType.Assembly,
          description: 'Wiring assembly',
          category: AssemblyCategory.SpecializedWiring as SpecializedCategory,
        },
      ];
      assemblyFacadeMock.specializedWiringItems = signal(expectedItems);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Wiring);
      fixture.detectChanges();

      const treeList = resolveStageTreeList();

      expect(treeList.dataSource).toEqual(expectedItems);
    });

    it('should hide column headers', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      const treeList = resolveStageTreeList();

      expect(treeList.showColumnHeaders).toBe(false);
    });

    it('should use id as the key expression', () => {
      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      const treeList = resolveStageTreeList();

      expect(treeList.keyExpr).toBe('id');
    });
  });

  describe('stage items signal', () => {
    it('should return accessories items when stage type is accessories', () => {
      assemblyFacadeMock.specializedAccessoriesItems = signal([
        {
          id: 'acc-1',
          contentType: SpecializedItemContentType.Item,
          description: 'Accessory item',
          category: AssemblyCategory.SpecializedAccessories as SpecializedCategory,
        },
      ]);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Accessories);
      fixture.detectChanges();

      expect(component.stageItems()).toEqual(assemblyFacadeMock.specializedAccessoriesItems());
    });

    it('should return wiring items when stage type is wiring', () => {
      assemblyFacadeMock.specializedWiringItems = signal([
        {
          id: 'wire-1',
          contentType: SpecializedItemContentType.Assembly,
          description: 'Wiring assembly',
          category: AssemblyCategory.SpecializedWiring as SpecializedCategory,
        },
      ]);

      setup();
      fixture.componentRef.setInput('stageType', SpecializedTakeoffStages.Wiring);
      fixture.detectChanges();

      expect(component.stageItems()).toEqual(assemblyFacadeMock.specializedWiringItems());
    });
  });
});
