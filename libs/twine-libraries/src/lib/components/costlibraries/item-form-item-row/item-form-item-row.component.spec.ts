import { EventEmitter, SimpleChange } from "@angular/core";
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

// Router needs it
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from "../../../common/twine-common.module";
import { MatIconModule, MatIcon } from "@angular/material"
import { Store } from '@ngrx/store';

import { ItemFormItemRowComponent } from './item-form-item-row.component';
import { TestHelper } from '../../../../test/TestHelper';

import { ItemRow, ItemRowCollections } from "../ItemRowContainer/item-row";
import { ItemVM as Item } from "apps/twineui/src/app/viewModel/item";
import { CostTypeVM as CostType } from "apps/twineui/src/app/viewModel/costtype";

describe(ItemFormItemRowComponent.name, () => {
  let component: ItemFormItemRowComponent;
  let fixture: ComponentFixture<ItemFormItemRowComponent>;
  const descriptionText = "Concrete Slab";

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [ 
        ItemFormItemRowComponent
      ],
      imports: [RouterTestingModule, MatIconModule, TwineCommonModule, HttpClientTestingModule],
      providers: [{provide: Store},
        {provide: ItemFormItemRowComponent, useFactory: () => createComponentStub},
        { provide: TwinePersistConfigService, useValue: {costLibraryURI:"http://localhost:49792/costlibraries"}}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemFormItemRowComponent);
    component = fixture.componentInstance;

    const item = new Item();

    // https://angular.io/guide/testing#component-with-inputs-and-outputs
    
    // set up inputs and outputs
    const fieldChanged = new EventEmitter<object>();
    const systemCostTypes: CostType[] = [];
    const itemColumnInfos = undefined; // yes, undefined
    const costItemAdded = new EventEmitter<CostType>();
    const costItemRemoved = new EventEmitter<CostType>();

    const wbsTypes = [];
    // TODO: Finish
    const collections = {} as ItemRowCollections;
    const itemRow = new ItemRow(item, collections, wbsTypes);

    item.description = descriptionText;

    component.itemRow = itemRow;
    // Ditto
    //component.systemCostTypes = systemCostTypes;
    component.itemColumnInfos = itemColumnInfos;
    component.fieldChanged = fieldChanged;
    component.costItemAdded = costItemAdded;
    component.costItemRemoved = costItemRemoved;

    // simulate angular reporting changes to inputs
    component.ngOnChanges({
      itemRow: new SimpleChange(undefined, itemRow, true),
      itemColumnInfos : new SimpleChange(undefined, itemColumnInfos, true),
      systemCostTypes : new SimpleChange(undefined, systemCostTypes, true),
    });
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it("should display required UI items", () => {
    
    fixture.detectChanges();
    
    const helper = new TestHelper(fixture.debugElement);

      component.dataEntryLogics.forEach(logic => {
        let lid = logic.id;
        let elem = helper.getById(logic.id);
        expect(elem).toBeDefined();
      });
  });

  it("should retrieve same value from representative UI element that was loaded earlier", () => {
      const nameof = <T>(name: keyof T) => name;   
      
      fixture.detectChanges();
    
      const helper = new TestHelper(fixture.debugElement);

      const id = ItemFormItemRowComponent.generateElementId(component.itemRow, nameof<Item>("description"));

      const input = helper.getById<HTMLInputElement>(id);
      expect(input).toBeDefined();

      if (input) {
        const text = input.attributes["ng-reflect-model"].value;

        expect(text).toBe(descriptionText);
      }
  });
});

