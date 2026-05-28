import { HttpClientModule } from "@angular/common/http"
import { ComponentFixture, TestBed } from "@angular/core/testing"
import { FormsModule } from "@angular/forms"
import { RouterTestingModule } from "@angular/router/testing"
import { TranslocoTestingModule } from '@jsverse/transloco'
import { TranslocoLocaleModule } from '@jsverse/transloco-locale'
import { ChipItem, InputChipConfig } from "../chip/chip-config"
import { ChipComponent } from "../chip/chip.component"
import { ChipPanelComponent } from "./chip-panel.component"
import { EventEmitter, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { UiCommonModule } from "../../ui-common.module"
import { ChipPanelService } from "./chip-panel-service"

describe(ChipPanelComponent.name, () => {
  let component: ChipPanelComponent;
  let fixture: ComponentFixture<ChipPanelComponent>;
  let panelService: ChipPanelService;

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
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ChipPanelComponent);
    component = fixture.componentInstance;
    panelService = TestBed.inject(ChipPanelService);
  });

  it('should create when component is initialized', () => {
    expect(component).toBeDefined();
  });

  describe('chipAdded service event', () => {
    it('should add chip to items when chipAdded event matches panel id', () => {
      component.config = new InputChipConfig(false);
      component.id = '3';
      component.add();
      const newItem = { id: '1', name: 'east' };

      panelService.chipAdded.emit({ panelId: '3', vm: newItem });

      expect(component.items.length).toBe(1);
      expect(component.items[0].text).toBe('east');
      expect(component.items[0].id).toBe('3-1');
      expect(component.isAdding).toBe(false);
    });

    it('should not add chip to items when chipAdded event targets a different panel id', () => {
      component.config = new InputChipConfig(false);
      component.id = '3';
      const newItem = { id: '1', name: 'east' };

      panelService.chipAdded.emit({ panelId: '2', vm: newItem });

      expect(component.items.length).toBe(0);
    });

    it('should not add duplicate chip when chipAdded event contains a name already present in items', () => {
      component.config = new InputChipConfig(false);
      component.id = '3';
      component.items.push(new ChipItem('3-1', 'east', component.config));
      const newItem = { id: '2', name: 'east' };

      panelService.chipAdded.emit({ panelId: '3', vm: newItem });

      expect(component.items.length).toBe(1);
    });
  });

  describe('doneAdding service event', () => {
    it('should emit onEndAdd and set isAdding to false when doneAdding event matches panel id', () => {
      component.id = '3';
      component.add();
      const spy = jest.spyOn(component.onEndAdd, 'emit');

      panelService.doneAdding.emit('3');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(component.isAdding).toBe(false);
    });

    it('should not emit onEndAdd and should keep isAdding true when doneAdding event targets a different panel id', () => {
      component.id = '3';
      component.add();
      const spy = jest.spyOn(component.onEndAdd, 'emit');

      panelService.doneAdding.emit('2');

      expect(spy).not.toHaveBeenCalled();
      expect(component.isAdding).toBe(true);
    });
  });

  describe('chipRemoved service event', () => {
    it('should remove chip from items when chipRemoved event matches panel id and item is found', () => {
      component.config = new InputChipConfig(false);
      component.id = '3';
      component.items.push(new ChipItem('3-1', 'east', component.config));
      component.items.push(new ChipItem('3-2', 'west', component.config));

      panelService.chipRemoved.emit({ panelId: '3', dataId: '1' });

      expect(component.items.length).toBe(1);
      expect(component.items[0].text).toBe('west');
    });

    it('should not remove any chip when chipRemoved event targets a different panel id', () => {
      component.config = new InputChipConfig(false);
      component.id = '3';
      component.items.push(new ChipItem('3-1', 'east', component.config));

      panelService.chipRemoved.emit({ panelId: '2', dataId: '1' });

      expect(component.items.length).toBe(1);
    });
  });

  describe('chipRenamed service event', () => {
    it('should update chip text when chipRenamed event matches panel id and item is found', () => {
      component.config = new InputChipConfig(false);
      component.id = '3';
      component.items.push(new ChipItem('3-1', 'east', component.config));

      panelService.chipRenamed.emit({ panelId: '3', dataId: '1', newName: 'renamed' });

      expect(component.items[0].text).toBe('renamed');
    });

    it('should not update chip text when chipRenamed event targets a different panel id', () => {
      component.config = new InputChipConfig(false);
      component.id = '3';
      component.items.push(new ChipItem('3-1', 'east', component.config));

      panelService.chipRenamed.emit({ panelId: '2', dataId: '1', newName: 'renamed' });

      expect(component.items[0].text).toBe('east');
    });
  });

  describe('add', () => {
    it('should emit onBeginAdd, expand expando, and set isAdding to true when add is called', () => {
      component.onBeginAdd = new EventEmitter();
      const spy = jest.spyOn(component.onBeginAdd, 'emit');
      component.add();
      expect(spy).toHaveBeenCalled();
      expect(component.expando.isExpanded).toBeTruthy();
      expect(component.isAdding).toBe(true);
    });
  });

  describe('doneAdding', () => {
    it('should emit onEndAdd and set isAdding to false when doneAdding is called', () => {
      component.onEndAdd = new EventEmitter();
      const spy = jest.spyOn(component.onEndAdd, 'emit');
      component.add();
      component.doneAdding();
      expect(spy).toHaveBeenCalled();
      expect(component.isAdding).toBe(false);
    });
  });

  describe('removeChip', () => {
    it('should remove chip item when id matches and not remove when id is not found', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      component.items.push(obj1);
      component.removeChip('3');
      expect(component.items.length).toBe(2);
      component.removeChip('2');
      expect(component.items.length).toBe(1);
      expect(component.items[0].id).toBe('1');
      expect(component.items[0].text).toBe('west');
    });
  });

  describe('saveChip', () => {
    it('should not alter items when saving existing or non-existing id', () => {
      component.config = new InputChipConfig(false);
      component.items = [{ id: '1', text: 'east', config: component.config } as ChipItem, { id: '2', text: 'west', config: component.config } as ChipItem];
      component.saveChip('1');
      expect(component.items.length).toBe(2);
      component.saveChip('3');
      expect(component.items.length).toBe(2);
    });
  });

  describe('selectChips', () => {
    it('should select chips whose computed item id matches a selection entry', () => {
      component.id = '3';
      component.config = new InputChipConfig(false);
      component.items = [new ChipItem('3-1', 'east', component.config)];

      component.selectChips([{ name: 'east', id: '1' }]);

      expect(component.items[0].isSelected).toBe(true);
    });

    it('should not select chips when no selection id matches any item', () => {
      component.id = '3';
      component.config = new InputChipConfig(false);
      component.items = [{ id: '3-1', text: 'east', config: component.config, isSelected: false } as ChipItem];

      component.selectChips([{ name: 'east', id: '99' }]);

      expect(component.items[0].isSelected).toBe(false);
    });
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
      const spy = jest.spyOn(component.onSelect, 'next');
      component.chipClicked([component.items[0].id, { shiftKey: true } as MouseEvent]);
      component.chipClicked([component.items[1].id, { shiftKey: true } as MouseEvent]);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalledTimes(2);
      expect(component.items[1].isSelected).toBeTruthy();
    });

    it('should select chip when multiple is true', () => {
      component.multiple = true;
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      component.items.push(obj1);
      component.onSelect = new EventEmitter();
      const spy = jest.spyOn(component.onSelect, 'next');
      component.chipClicked([component.items[1].id, { shiftKey: true } as MouseEvent]);
      fixture.detectChanges();
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ selected: expect.any(Array) }));
      expect(component.items[1].isSelected).toBe(true);
    });

    it('should toggle chip selection state when clicking a chip without shift key', () => {
      component.config = new InputChipConfig(false);
      const obj = new ChipItem('1', 'west', component.config);
      component.items.push(obj);
      const obj1 = new ChipItem('2', 'east', component.config);
      obj1.isSelected = true;
      component.items.push(obj1);
      component.onSelect = new EventEmitter();
      const spy = jest.spyOn(component.onSelect, 'next');
      component.multiple = true;
      component.chipClicked(['2', { shiftKey: false } as MouseEvent]);
      expect(spy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ selected: expect.any(Array), deselected: expect.any(Array) }));
      expect(component.items[1].isSelected).toBe(false);

      obj1.isSelected = false;
      component.chipClicked(['2', { shiftKey: false } as MouseEvent]);
      expect(component.items[1].isSelected).toBe(true);
    });
  });

  describe('ngOnChanges', () => {
    it('should rebuild items from itemsSource and restore previously selected chips when itemsSource changes', () => {
      component.config = new InputChipConfig(false);
      const item = [{id:'1', name: 'east', text: 'east'}, {id:'5', name: 'test', text: 'test'}];
      component.items = [{ id: '1', text: 'east', config: component.config, isSelected: true, leftIcon: 'icon' } as ChipItem, { id: '2', text: 'west', config: component.config } as ChipItem, { id: '3', text: 'west', config: component.config, isSelected: true } as ChipItem];
      fixture.detectChanges();
      component.ngOnChanges({ itemsSource: new SimpleChange(null, item, false) });
      expect(component.items.length).toBe(2);
      const selectedItems = component.items.filter(i => i.isSelected);
      component.ngOnChanges({ itemsSource: new SimpleChange([], item, false) });
      expect(selectedItems[0].id).toEqual(component.items[0].id);
      expect(selectedItems.length).toBe(2);
      component.ngOnChanges({ itemsSource: new SimpleChange(item, item, false) });
      expect(component.items.length).toBe(2);
      component.ngOnChanges({ itemsSource: new SimpleChange(undefined, undefined, false) });
      expect(component.items.length).toBe(2);

      const item1 = [{id:'', name: 'east', text: 'east'}, {id:'a', name: 'test', text: 'test'}];
      component.ngOnChanges({itemsSource: new SimpleChange([], item1, false)});
      expect(selectedItems.length).toBe(2);
    });
  });
});
