import { HttpClientModule } from "@angular/common/http"
import { FormsModule } from "@angular/forms"
import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { ChipPanelComponent } from "./chip-panel.component"
import { ChipComponent, ChipItem, ChipTypes, BaseChipConfig, InputChipConfig } from "../chip/chip.component"
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { RouterTestingModule } from "@angular/router/testing"
// import { ExpandoRowComponent } from "../../../common/expando-row/expando-row.component";
import { EventEmitter, SimpleChange } from "@angular/core"
import { ChipPanelService } from "./chip-panel-service"
import { UiCommonModule } from "../../ui-common.module"
import { MockMatIconComponent } from "libs/ecui/utils-common/src/lib/test/test-helper";

describe(ChipPanelComponent.name,
  () => {
    let component: ChipPanelComponent;
    let fixture: ComponentFixture<ChipPanelComponent>;

    beforeEach(async(() => {
      const panelServiceStub = <any>{
        // chipAdded : new EventEmitter(true)
        // doneAdding () {return undefined},
        // chipRemoved () {return undefined},
      };

      TestBed.configureTestingModule({
        declarations: [
          ChipPanelComponent,
          ChipComponent
        ],
        imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, TranslocoTestingModule, UiCommonModule,
          TranslocoLocaleModule.init(),],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
        ]
      }).overrideModule(MatIconModule, {
        remove: {
           declarations: [MatIcon],
           exports: [MatIcon]
        },
        add: {
            declarations: [MockMatIconComponent],
            exports: [MockMatIconComponent]
       }
       }).compileComponents();
    }));

    beforeEach(() => {
      fixture = TestBed.createComponent(ChipPanelComponent);
      component = fixture.componentInstance;

    });

    it('should create', () => {
      expect(component).toBeDefined();

      component.multiple = true;
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('2', 'west', component.config);
      component.items.push(obj);
      component.id = "3";
      const newItem = { id: '1', name: 'east' }

      const panelService = TestBed.inject(ChipPanelService);
      // Not mine, ignore
      panelService.chipAdded.emit({ panelId: "2", vm: newItem });
      expect(component.items.length).toBe(1);

      // Mine and not there, add
      panelService.chipAdded.emit({ panelId: "3", vm: newItem });
      expect(panelService.chipAdded).toBeDefined();
      expect(component.items.length).toBe(2);

      const spy = spyOn(component, 'doneAdding')
      panelService.doneAdding.emit("3");
      expect(panelService.doneAdding).toBeDefined();
      expect(component.items.length).toBe(2);
      panelService.doneAdding.emit("2");
      expect(spy).toHaveBeenCalled();

      panelService.chipRemoved.emit({ panelId: "2", dataId: '1' });
      expect(panelService.chipRemoved).toBeDefined();
      expect(component.items.length).toBe(2);

      panelService.chipRemoved.emit({ panelId: "3", dataId: '1' });
      expect(component.items.length).toBe(1);

      panelService.chipRenamed.emit({ panelId: "2", dataId: '1', newName: 'newValue' });
      expect(component.items.length).toBe(1);
      panelService.chipRenamed.emit({ panelId: "3", dataId: '1', newName: 'newValue' });
      expect(panelService.chipAdded).toBeDefined();
      expect(component.items.length).toBe(1);
      expect(component.id).toEqual('3');
    });

    it('add', () => {
      component.onBeginAdd = new EventEmitter();
      const spy = spyOn(component.onBeginAdd, 'emit')
      component.add();
      expect(spy).toHaveBeenCalled();
      expect(component.expando.isExpanded).toBeTruthy();
    });

    it('doneAdding', () => {
      component.onEndAdd = new EventEmitter();
      const spy = spyOn(component.onEndAdd, 'emit')
      component.doneAdding();
      expect(spy).toHaveBeenCalled();
    });

    it('should remove chip item', () => {
      const isAdding = component.isAdding;
      fixture.detectChanges();
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      component.items.push(obj1);
      component.removeChip('3');
      expect(component.items.length).toBe(2);
      component.removeChip('2');
      expect(component.items.length).toBe(1);
    });

    it('should save chip item', () => {
      component.config = new InputChipConfig(false);
      component.items = [{ id: '1', text: 'east', config: component.config } as ChipItem, { id: '2', text: 'west', config: component.config } as ChipItem];
      component.saveChip('1');
      expect(component.items.length).toBe(2)
      //expect(console.log).toBeTruthy();
      component.saveChip('3');
      expect(component.items.length).toBe(2)
    });

    it('should select chip item', () => {
      component.id = '3'
      const selections = [{ name: 'east', id: '1' }, { name: 'north', id: '3' }];
      component.config = new InputChipConfig(false);
      component.items = [{ id: '1', text: 'east', config: component.config, isSelected: false } as ChipItem];
      component.config = new InputChipConfig(false);
      component.selectChips(selections);
      expect(component.items[0].isSelected).toBe(false);
    })

    it('should addChip chip item', () => {
      const values = [{ name: '', id: '2' }, { name: 'east', id: '1' }, { name: undefined }, { name: 'north', id: '3' }];
      component.config = new InputChipConfig(false);
      component.items = [{ id: '1', text: 'east', config: component.config } as ChipItem, { id: '2', text: 'west', config: component.config } as ChipItem];
      component.addChip(undefined);
      expect(component.items.length).toBe(2);

      component.addChip(values[0]);
      expect(component.items.length).toBe(2);

      component.addChip(values[1]);
      expect(values[1].name).toEqual(component.items[0].text);
      expect(component.items.length).toBe(2);

      component.addChip(values[3], false);
      expect(component.items.length).toBe(3);
    });

    it('should select the chip', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      component.items.push(obj1);
      component.onSelect = new EventEmitter();
      const spy = spyOn(component.onSelect, 'next')
      component.chipClicked([component.items[0].id, { shiftKey: true } as MouseEvent]);
      component.chipClicked([component.items[1].id, { shiftKey: true } as MouseEvent]);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled()
      expect(component.items[1].isSelected).toBeTruthy();
    })

    it('chip selection', () => {
      component.multiple = true;
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      component.items.push(obj1);
      component.onSelect = new EventEmitter();
      const spy = spyOn(component.onSelect, 'next')
      component.chipClicked([component.items[1].id, { shiftKey: true } as MouseEvent]);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled()
      expect(component.items[1].isSelected).toBe(true);
    })

    it('else part with chip selection', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      obj1.isSelected = true;
      component.items.push(obj1);
      component.onSelect = new EventEmitter();
      const spy = spyOn(component.onSelect, 'next')
      component.multiple = true;
      component.chipClicked(['2', { shiftKey: false } as MouseEvent]);
      expect(spy).toHaveBeenCalled();
      expect(component.items[1].isSelected).toBe(false);

      obj1.isSelected = false;
      component.chipClicked(['2', { shiftKey: false } as MouseEvent]);
      expect(component.items[1].isSelected).toBe(true);
    })

    it('ngOnChanges', () => {
      component.config = new InputChipConfig(false);
      const item = [{id:'1', name: 'east', text: 'east'}, {id:'5', name: 'test', text: 'test'}]
      component.items = [{ id: '1', text: 'east', config: component.config, isSelected: true, leftIcon: 'icon' } as ChipItem, { id: '2', text: 'west', config: component.config } as ChipItem, { id: '3', text: 'west', config: component.config, isSelected: true } as ChipItem];
      fixture.detectChanges();
      component.ngOnChanges(
        {
        itemsSource: new SimpleChange(null, item, false),
      });
      expect(component.items.length).toBe(2);
      const selectedItems = component.items.filter(i=> i.isSelected)
      component.ngOnChanges(
        {
        itemsSource: new SimpleChange([], item, false),
      });
      expect(selectedItems[0].id).toEqual(component.items[0].id);
      expect(selectedItems.length).toBe(2);
      component.ngOnChanges(
        {
        itemsSource: new SimpleChange(item, item, false),
      });
      expect(component.items.length).toBe(2);
      component.ngOnChanges(
        {
        itemsSource: new SimpleChange(undefined, undefined, false),
      });
      expect(component.items.length).toBe(2);

      //else part
      const item1 = [{id:'', name: 'east', text: 'east'}, {id:'a', name: 'test', text: 'test'}]
      component.ngOnChanges({itemsSource: new SimpleChange([], item1, false)});
      expect(selectedItems.length).toBe(2);
    })


    //         it("should have required UI items",
    //             () => {
    //                 expect(comp.config.isReadOnly).toBeTruthy();
    //                 expect(comp.multiple).toBeFalsy();
    //                 expect(comp.adding).toBeFalsy();
    //                 expect(comp.itemsSearch).toBeUndefined();

    //                 const helper = new TestHelper(fixture.debugElement);
    //                 // Must have these
    //                 helper.mustHaveIds([comp.id + "-add-button", comp.id + "-title"]);
    //             });

    //         it("should be able to click add button",
    //             () => {
    //                 setupProvider();
    //                 comp.add();
    //                 fixture.detectChanges();

    //                 expect(comp.adding).toBeTruthy();

    //                 // Must have these
    //                 // TODO: Uncomment when editor is resolve
    //                 //const helper = new TestHelper(fixture.debugElement);
    //                 //helper.mustHaveIds([comp.id + "-editor"]);
    //             });

    //         // (ED - 021219)  This component changed a bit.  Not sure if this test is still relevent.  If it is, it probably needs adjusting.
    //         //it("should show toggle single button for multi-row", () => {
    //         //    comp.multiRowUpdator.isMultiRow = true;
    //         //    fixture.detectChanges();

    //         //    expect(comp.isMultiRow).toBeTruthy();
    //         //    // Must have these
    //         //    const helper = new TestHelper(fixture.debugElement);
    //         //    helper.mustHaveIds([comp.id + "-toggle-s"]);
    //         //});

    //         // (ED - 021219)  This component changed a bit.  Not sure if this test is still relevent.  If it is, it probably needs adjusting.
    //         //it("should be able to toggle to single row", () => {
    //         //    comp.items = [{ width: 100, config: comp.config } as ChipItem, { width: 150, config: comp.config } as ChipItem];
    //         //    comp.multiRowUpdator.updateMultiRow(200, comp.items);
    //         //    fixture.detectChanges();

    //         //    expect(comp.isMultiRow).toBeTruthy();

    //         //    comp.toggle();
    //         //    fixture.detectChanges();
    //         //    expect(comp.isMultiRow).toBeFalsy();

    //         //    // Must have these
    //         //    const helper = new TestHelper(fixture.debugElement);
    //         //    helper.mustHaveIds([comp.id + "-toggle-m"]);
    //         //});

    //         it("should be able to shift-click multiple chips", () => {
    //             fixture.debugElement.styles.width = "600px";

    //             myWbses.forEach(wbs => {
    //                 comp.addChip(wbs, false);
    //                 fixture.detectChanges();
    //             });

    //             comp.isExpanded = true;
    //             fixture.detectChanges();

    //             comp.chipClicked([comp.items[0].id, { shiftKey: true } as MouseEvent]);
    //             comp.chipClicked([comp.items[2].id, { shiftKey: true } as MouseEvent]);
    //             fixture.detectChanges();

    //             expect(comp.items[1].isSelected).toBeTruthy();
    //         });

    //         // Helpers
    //         function setupProvider() {
    //             comp.searchLogic = new TextInputLogic();
    //             let searchProvider = new NameSearchProvider<EstimateWbsDto>();
    //             comp.searchProvider = searchProvider;
    //             searchProvider.setItems(myWbses);
    //         }
  });



