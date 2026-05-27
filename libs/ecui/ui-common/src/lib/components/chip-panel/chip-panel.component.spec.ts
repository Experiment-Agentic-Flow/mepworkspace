import { HttpClientModule } from "@angular/common/http"
import { ComponentFixture, TestBed } from "@angular/core/testing"
import { FormsModule } from "@angular/forms"
import { RouterTestingModule } from "@angular/router/testing"
import { TranslocoTestingModule } from '@jsverse/transloco'
import { TranslocoLocaleModule } from '@jsverse/transloco-locale'
import { ChipItem, InputChipConfig } from "../chip/chip-config"
import { ChipComponent } from "../chip/chip.component"
import { ChipPanelComponent } from "./chip-panel.component"
import { EventEmitter, SimpleChange, provideZoneChangeDetection } from '@angular/core';import { UiCommonModule } from "../../ui-common.module"
import { ChipPanelService } from "./chip-panel-service"

describe(ChipPanelComponent.name, () => {
  let component: ChipPanelComponent;
  let fixture: ComponentFixture<ChipPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ChipPanelComponent,
        ChipComponent,
        RouterTestingModule, FormsModule, HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        UiCommonModule,
        TranslocoLocaleModule,
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipPanelComponent);
    component = fixture.componentInstance;
  });

  describe('component creation', () => {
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

      const spy = jest.spyOn(component, 'doneAdding')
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
  });

  describe('add', () => {
    it('should emit onBeginAdd and expand expando', () => {
      component.onBeginAdd = new EventEmitter();
      const spy = jest.spyOn(component.onBeginAdd, 'emit')
      component.add();
      expect(spy).toHaveBeenCalled();
      expect(component.expando.isExpanded).toBeTruthy();
    });
  });

  describe('doneAdding', () => {
    it('should emit onEndAdd', () => {
      component.onEndAdd = new EventEmitter();
      const spy = jest.spyOn(component.onEndAdd, 'emit')
      component.doneAdding();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('removeChip', () => {
    it('should remove chip item when id matches', () => {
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
  });

  describe('saveChip', () => {
    it('should not alter items when saving existing or non-existing id', () => {
      component.config = new InputChipConfig(false);
      component.items = [{ id: '1', text: 'east', config: component.config } as ChipItem, { id: '2', text: 'west', config: component.config } as ChipItem];
      component.saveChip('1');
      expect(component.items.length).toBe(2)
      //expect(console.log).toBeTruthy();
      component.saveChip('3');
      expect(component.items.length).toBe(2)
    });
  });

  describe('selectChips', () => {
    it('should select chips matching selections', () => {
      component.id = '3'
      const selections = [{ name: 'east', id: '1' }, { name: 'north', id: '3' }];
      component.config = new InputChipConfig(false);
      component.items = [{ id: '1', text: 'east', config: component.config, isSelected: false } as ChipItem];
      component.config = new InputChipConfig(false);
      component.selectChips(selections);
      expect(component.items[0].isSelected).toBe(false);
    })
  });

  describe('addChip', () => {
    it('should validate values and add when valid', () => {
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
  });

  describe('chipClicked', () => {
    it('should emit selection and select chip when shift-clicking', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      component.items.push(obj1);
      component.onSelect = new EventEmitter();
      const spy = jest.spyOn(component.onSelect, 'next')
      component.chipClicked([component.items[0].id, { shiftKey: true } as MouseEvent]);
      component.chipClicked([component.items[1].id, { shiftKey: true } as MouseEvent]);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalled()
      expect(component.items[1].isSelected).toBeTruthy();
    })

    it('should select chip when multiple is true', () => {
      component.multiple = true;
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      component.items.push(obj1);
      component.onSelect = new EventEmitter();
      const spy = jest.spyOn(component.onSelect, 'next')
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
      const spy = jest.spyOn(component.onSelect, 'next')
      component.multiple = true;
      component.chipClicked(['2', { shiftKey: false } as MouseEvent]);
      expect(spy).toHaveBeenCalled();
      expect(component.items[1].isSelected).toBe(false);

      obj1.isSelected = false;
      component.chipClicked(['2', { shiftKey: false } as MouseEvent]);
      expect(component.items[1].isSelected).toBe(true);
    })
  });

  describe('ngOnChanges', () => {
    it('should handle itemsSource changes and selection logic', () => {
      component.config = new InputChipConfig(false);
      const item = [{id:'1', name: 'east', text: 'east'}, {id:'5', name: 'test', text: 'test'}]
      component.items = [{ id: '1', text: 'east', config: component.config, isSelected: true, leftIcon: 'icon' } as ChipItem, { id: '2', text: 'west', config: component.config } as ChipItem, { id: '3', text: 'west', config: component.config, isSelected: true } as ChipItem];
      fixture.detectChanges();
      component.ngOnChanges({ itemsSource: new SimpleChange(null, item, false) });
      expect(component.items.length).toBe(2);
      const selectedItems = component.items.filter(i=> i.isSelected)
      component.ngOnChanges({ itemsSource: new SimpleChange([], item, false) });
      expect(selectedItems[0].id).toEqual(component.items[0].id);
      expect(selectedItems.length).toBe(2);
      component.ngOnChanges({ itemsSource: new SimpleChange(item, item, false) });
      expect(component.items.length).toBe(2);
      component.ngOnChanges({ itemsSource: new SimpleChange(undefined, undefined, false) });
      expect(component.items.length).toBe(2);

      // else part
      const item1 = [{id:'', name: 'east', text: 'east'}, {id:'a', name: 'test', text: 'test'}]
      component.ngOnChanges({itemsSource: new SimpleChange([], item1, false)});
      expect(selectedItems.length).toBe(2);
    })
  });

  // commented legacy tests preserved
});
