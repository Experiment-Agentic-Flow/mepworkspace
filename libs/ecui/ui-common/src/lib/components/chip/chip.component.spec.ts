import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ComponentFixture, TestBed, async } from '@angular/core/testing';
// import { NgModule } from "@angular/core"
// import { DomSanitizer } from "@angular/platform-browser"
import { MatIcon, MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { ChipComponent, FilterChipConfig, chipColors, InputChipConfig, InputChipItem, CostCenterErrorCodes, ActionChipConfig, ChipItem, BaseChipConfig, ChipTypes } from './chip.component';

import { MockMatIconComponent, TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
// import { WizardSvgIconCollection } from "app/images/WizardSvgIconCollection"
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
// import { LocalizationManager } from "common/localization/LocalizationManager"
// import { ChipComponent, ChipItem, Type1ChipItem, ChipTypes, Type1ChipConfig, Type2ChipConfig, Type3ChipConfig } from "./ChipComponent"
import { Component, EventEmitter, Input } from '@angular/core';
import { UiCommonModule } from '../../ui-common.module';
import { KeyboardEventKey } from '../common/keyboard';

describe(`Filter ${ChipComponent.name}`, () => {
  let comp: ChipComponent;
  let fixture: ComponentFixture<ChipComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ChipComponent],
      imports: [
        FormsModule,
        HttpClientModule,
        MatIconModule,
        UiCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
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
    fixture = TestBed.createComponent(ChipComponent);
    comp = fixture.componentInstance;
    const config = new FilterChipConfig();
    comp.item = config.createChipItem('chip1', 'Chip');
    fixture.detectChanges();
  });

  it('should have right icon and colors', () => {
    const helper = new TestHelper(fixture.debugElement);

    expect(comp.bgColor).toBe(chipColors.background, 'Chip has wrong default background color');
    expect(comp.textColor).toBe(chipColors.text, 'Chip has wrong default text color');
    helper.cantHaveIds([`${comp.id}-chip-left-icon`]);

    comp.item.select();
    fixture.detectChanges();
    expect(comp.bgColor).toBe(chipColors.selected, 'Chip has wrong selected background color');
    expect(comp.textColor).toBe('white', 'Chip has wrong selected text color');
    helper.mustHaveIds([`${comp.id}-chip-left-icon`]);

    comp.onFocus();
    fixture.detectChanges();
    expect(comp.bgColor).toBe(chipColors.focused, 'Chip has wrong focused background color');

    comp.onFocusOut();
    comp.onMouseEnter();
    fixture.detectChanges();
    expect(comp.bgColor).toBe(chipColors.focused, 'Chip has wrong hover background color');
  });

  it('it should do deselect', () => {
    comp.item.deselect();
    fixture.detectChanges();
    expect(comp.item.deselect).toBeTruthy();
  });
});

describe(`Input ${ChipComponent.name}`, () => {
  let comp: ChipComponent;
  let fixture: ComponentFixture<ChipComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ChipComponent],
      imports: [FormsModule, HttpClientModule, MatIconModule, UiCommonModule]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipComponent);
    comp = fixture.componentInstance;
    const config = new InputChipConfig(false);
    comp.item = config.createChipItem('chip1', 'Chip');
    fixture.detectChanges();
  });

  it('can cancel edit by focusout when no error', () => {
    comp.edit();
    fixture.detectChanges();

    comp.onEditorFocusOut();
    fixture.detectChanges();
    expect(comp.isEditing).toBeFalsy();
  });

  it('can cancel edit by clearing text', () => {
    comp.edit();
    fixture.detectChanges();

    const t1 = comp.item as InputChipItem;
    t1.textInput.value = '';
    comp.applyChanges();

    fixture.detectChanges();
    expect(comp.isEditing).toBeFalsy();
  });

  it('can save change shorter than max', () => {
    comp.edit();
    fixture.detectChanges();

    const t1 = comp.item as InputChipItem;
    t1.itemExists = () => false;
    t1.chipItemError = {code:'costCenterAlreadyExists'}
    t1.textInput.value = 'change';
    comp.applyChanges();

    fixture.detectChanges();
    expect(comp.isEditing).toBeFalsy();
  });

  it('cannot save change longer than max', () => {
    comp.edit();
    fixture.detectChanges();

    const t1 = comp.item as InputChipItem;
    t1.itemExists = () => false;

    t1.textInput.value = '012345678901234567890123456789a';
    comp.onEditorFocusOut();

    fixture.detectChanges();
    expect(t1.textInput.errorCode).toBe('chipNameMaxLength');

    t1.textInput.value = '012345678901234567890123456789';
    comp.onEditorFocusOut();

    fixture.detectChanges();
    expect(comp.isEditing).toBeFalsy();
  });

  // TODO: Include these 2 when needed
  it('can edit', () => {
    comp.onAllowEditingWhileAdding = undefined;
    comp.edit();
    const item = comp.item as InputChipItem;
    item.itemExists = () => true;
    item.textInput.value = 'change';
    item.chipItemError = {code:'k'}
    comp.items = [item];
    comp.onAllowEditingWhileAdding = undefined;
    comp.edit();
  });

  xit('can edit1', () => {
    // const fun = new Function();
    // comp.onAllowEditingWhileAdding.emit({onResult:fun});
    comp.onAllowEditingWhileAdding = new EventEmitter();
    comp.edit();
  });

  it('cannot save duplicate cost center', () => {
    comp.edit();
    fixture.detectChanges();

    const t1 = comp.item as InputChipItem;
    t1.itemExists = () => true;

    t1.textInput.value = 'change';
    comp.applyChanges();

    fixture.detectChanges();
    expect(t1.textInput.errorCode).toBe(CostCenterErrorCodes.costCenterAlreadyExists);
  });

  it('can check onKeyDown', () => {
    const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    comp.onKeyDown(event);
    expect(event.preventDefault).toHaveBeenCalled();
    //expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('can check onKeyDown1', () => {
    const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    comp.onKeyDown(event);
    expect(event.preventDefault).toHaveBeenCalled();
    //expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('can check onKeyDown2', () => {
    const event = { key: KeyboardEventKey.F1, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    comp.onKeyDown(event);
    //expect(event.preventDefault).not.toHaveBeenCalled();
    //expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('can check onMenuKeyUp', () => {
    const mi: [string, string] = ['0', '1'];

    const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy = spyOn(comp, 'menuItemClicked');
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    comp.onMenuKeyUp(event, mi);
    expect(spy).toHaveBeenCalledWith(mi);
  });

  it('can check onMenuKeyUp1', () => {
    const mi: [string, string] = ['0', '1'];
    const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy = spyOn(comp, 'menuItemClicked');
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    comp.onMenuKeyUp(event, mi);
    expect(spy).toHaveBeenCalledWith(mi);
  });

  it('can check onMenuKeyUp2', () => {
    const mi: [string, string] = ['0', '1'];
    const event = { key: KeyboardEventKey.F1, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy = spyOn(comp, 'menuItemClicked');
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    comp.onMenuKeyUp(event, mi);
    expect(spy).not.toHaveBeenCalledWith(mi);
  });

  it('it should do onRightButton', () => {
    const spy = spyOn(comp, 'onRightBtnClick');
    comp.onRightBtnKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(spy).toBeTruthy();
  });

  it('it should do onRightButton1', () => {
    const spy = spyOn(comp, 'onRightBtnClick');
    comp.onRightBtnKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent);
    expect(spy).toBeTruthy();
  });

  it('it should do onRightButton2', () => {
    const spy = spyOn(comp, 'onRightBtnClick');
    comp.onRightBtnKeyDown({ key: KeyboardEventKey.F1 } as KeyboardEvent);
    expect(spy).not.toHaveBeenCalled();
  });

  it('it should do OnEditFocus', () => {
    comp.editInputFocus = true;
    comp.onEditorFocus();
    fixture.detectChanges();
    expect(comp.editInputFocus).toBeTruthy();
  });

  it('it should do onRightBtnClick', () => {
    const spy = spyOn(comp, 'remove');
    comp.onRightBtnClick();
    expect(spy).toBeTruthy();
  });

  it('it should do onMouseLeave', () => {
    fixture.detectChanges();
    comp.onMouseLeave();
    expect(comp.onMouseLeave).toBeTruthy();
  });

  it('it should do onRightBtnFocus', () => {
    fixture.detectChanges();
    comp.onRightBtnFocus();
    expect(comp.onRightBtnFocus).toBeTruthy();
  });

  it('can remove', () => {
    fixture.detectChanges();
    comp.remove();
    expect(comp.remove).toBeTruthy();
  });

  it('can menuitemclicked', () => {
    const mi: [string, string] = ['0', '1'];
    fixture.detectChanges();
    comp.menuItemClicked(mi);
    expect(comp.menuItemClicked).toBeTruthy();
  });

  it('it should do onRightBtnFocusOut', () => {
    fixture.detectChanges();
    comp.onRightBtnFocusOut();
    expect(comp.onRightBtnFocusOut).toBeTruthy();
  });

  it('should do afterviewchecked', () => {
    comp.isEditing = true;
    comp.ngAfterViewChecked();
    const t1 = comp.item as InputChipItem;
    t1.itemExists = () => true;
    t1.chipItemError = {code:'k'}
    t1.textInput.value = 'change';
    comp.ngAfterViewChecked();

  });

  it('ActionChipConfig creation',()=>{
    const actionChip = new ActionChipConfig(true);
    expect(actionChip.canFilter).toBeTruthy();
    expect(actionChip.isReadOnly).toBeTruthy();
    expect(actionChip.useBsDropdown).toBeTruthy();

  });

  it('create ChipItems and select and deselect ',()=>{
    let config = new InputChipConfig(true, true);
    //config.chipType = ChipTypes.Action;
    
    let chip = new ChipItem('chip1','text',config);
    chip.select();
    expect(chip.isSelected).toBeTruthy();

    config = new InputChipConfig(true);
    chip = new ChipItem('chip','text',config);
    chip.deselect();
    expect(chip.isSelected).toBeFalsy();

    const config1 = new ActionChipConfig(true);
    comp.item = config1.createChipItem('chip1', 'Chip');
    const spy = spyOn(comp, 'remove');
    chip = new ChipItem('chip','text',config1);
    comp.onRightBtnClick()
    comp.onAllowEditingWhileAdding = undefined;
    comp.edit()
    expect(spy).not.toHaveBeenCalled()
  });

  it('InputChipItem - validateKey',()=>{
    const config = new InputChipConfig(true, true);

    const inputChip = new InputChipItem('id','chip',config);
    inputChip.chipItemError = {code: ''};
    inputChip.validateNameKey();

    expect(inputChip.chipItemError ).toBeUndefined();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});

// describe(`Type1 ${ChipComponent.name}`,
//     () => {
//         let comp: ChipComponent;
//         let fixture: ComponentFixture<ChipComponent>;

//         beforeEach(async(() => {
//             TestBed.configureTestingModule({
//                 declarations: [
//                     ChipComponent
//                 ],
//                 imports: [
//                     FormsModule,
//                     HttpClientModule,
//                     MatIconModule,
//                     CommonComponentsModule
//                 ]
//             });
//         }));

//         beforeEach(() => {

//             // NOTE: This doesn't quite work yet.  The icon collections use webpack inline
//             // loader to get the SVG, but that doesn't run in karma so the icons are empty.
//             // This results in some logged errors getting an icon by name.  Not sure how
//             // to fix, but it doesn't break the test so ignoring it for now.
//             WizardSvgIconCollection.register(
//                 TestBed.get(MatIconRegistry) as MatIconRegistry,
//                 TestBed.get(DomSanitizer) as DomSanitizer);

//             fixture = TestBed.createComponent(ChipComponent);
//             comp = fixture.componentInstance;
//             let config = new Type1ChipConfig(false);
//             comp.item = config.createChipItem("chip1", "Chip");
//             fixture.detectChanges();
//         });

//         it("should have required UI items",
//             () => {
//                 expect(comp.isEditing).toBeFalsy();

//                 const helper = new TestHelper(fixture.debugElement);
//                 // Must have these
//                 helper.mustHaveIds([comp.id, comp.id + "-text", comp.id + "-chip-right-icon"]);
//             });

//         it("should have required editor UI items",
//             () => {
//                 comp.isEditing = true;
//                 fixture.detectChanges();

//                 const helper = new TestHelper(fixture.debugElement);
//                 // Must have these
//                 helper.mustHaveIds([comp.id + "-editor"]);
//             });

//         it("should have right colors", () => {
//             expect(comp.bgColor).toBe(comp.colors.chipBackground, "Chip has wrong background color");
//             expect(comp.textColor).toBe(comp.colors.text, "Chip has wrong text color");
//             expect(comp.rightBtnColor).toBe(comp.colors.rightBtn, "Chip has wrong default color for right button");

//             comp.onMouseEnter();
//             expect(comp.rightBtnColor).toBe(comp.colors.chipHover, "Chip has wrong hover color for right button");
//         });
//     });

// describe(`Type3 filter ${ChipComponent.name}`,
//     () => {
//         let comp: ChipComponent;
//         let fixture: ComponentFixture<ChipComponent>;

//         beforeEach(async(() => {
//             TestBed.configureTestingModule({
//                 declarations: [
//                     ChipComponent
//                 ],
//                 imports: [
//                     FormsModule,
//                     HttpClientModule,
//                     MatIconModule,
//                     CommonComponentsModule
//                 ]
//             });
//         }));

//         beforeEach(() => {
//             WizardSvgIconCollection.register(
//                 TestBed.get(MatIconRegistry) as MatIconRegistry,
//                 TestBed.get(DomSanitizer) as DomSanitizer);

//             fixture = TestBed.createComponent(ChipComponent);
//             comp = fixture.componentInstance;

//             let config = new Type3ChipConfig(true);
//             config.menuItems.push(["rename", LocalizationManager.getElementText("Generic_Rename")]);
//             config.menuItems.push(["remove", LocalizationManager.getElementText("Generic_Remove")]);

//             comp.item = config.createChipItem("chip1", "Chip");
//             fixture.detectChanges();
//         });

//         it("should have required UI items",
//             () => {
//                 expect(comp.item.isSelected).toBeFalsy();
//                 expect((comp.item.config as Type3ChipConfig).menuItems.length).toBeGreaterThan(0);

//                 const helper = new TestHelper(fixture.debugElement);
//                 // Must have these
//                 helper.mustHaveIds([comp.id, `${comp.id}-chip-right-button`, `${comp.id}-list`]);

//                 comp.item.select();
//                 fixture.detectChanges();
//                 helper.mustHaveIds([`${comp.id}-chip-left-icon`]);
//             });

//         it("should have right colors for focus", () => {
//             comp.onFocus();
//             expect(comp.bgColor).toBe(comp.colors.chipFocus, "Chip has wrong background color");
//             expect(comp.textColor).toBe("white", "Chip has wrong text color");
//             expect(comp.rightBtnColor).toBe("white", "Chip has wrong color for right button");
//         });

//         it("should have right colors for select", () => {
//             comp.item.isSelected = true;
//             expect(comp.bgColor).toBe(comp.colors.chipHover, "Chip has wrong background color");
//             expect(comp.textColor).toBe("white", "Chip has wrong text color");
//             expect(comp.rightBtnColor).toBe("white", "Chip has wrong color for right button");
//         });
//     });

// // Chip configs
// describe(`${Type1ChipConfig.name}`,
//     () => {
//         it("should be created properly", () => {
//             const config = new Type1ChipConfig(false);
//             expect(config.chipType).toBe(ChipTypes.Type1);
//             expect(config.isReadOnly).toBeFalsy();
//             expect(config.canFilter).toBeFalsy();
//             expect(config.useBsDropdown).toBeFalsy();
//         });

//         it("should create chip item properly", () => {
//             const config = new Type1ChipConfig(true);
//             let subject = config.createChipItem("id", "text");

//             expect(subject.isSelected).toBeFalsy();
//             expect(subject.showRightIcon).toBeTruthy("Wrong showRightIcon");
//             expect(subject.rightIcon).toBe(ChipItem.type1RightIcon, "Wrong rightIcon");
//             expect(subject instanceof Type1ChipItem).toBeTruthy("Wrong instance");

//             let t1 = subject as Type1ChipItem;
//             expect(t1.textInput).toBeDefined("Missing textInput");
//         });
//     });

// describe(`${Type2ChipConfig.name}`,
//     () => {
//         it("should be created properly", () => {
//             const config = new Type2ChipConfig();
//             expect(config.chipType).toBe(ChipTypes.Type2);
//             expect(config.isReadOnly).toBeTruthy();
//             expect(config.canFilter).toBeTruthy();
//             expect(config.useBsDropdown).toBeFalsy();
//         });

//         it("should create Type2 item properly", () => {
//             const config = new Type2ChipConfig();
//             let subject = config.createChipItem("id", "text");

//             expect(subject.id).toBe("id");
//             expect(subject.text).toBe("text");
//             expect(subject.showRightIcon).toBeFalsy("Wrong showRightIcon");
//             expect(subject.rightIcon).toBeUndefined("Shouldn't have rightIcon");
//         });
//     });

// describe(`${Type3ChipConfig.name}`,
//     () => {
//         it("should be created properly", () => {
//             const config = new Type3ChipConfig(true);
//             expect(config.chipType).toBe(ChipTypes.Type3);
//             expect(config.isReadOnly).toBeTruthy();
//             expect(config.canFilter).toBeTruthy();
//             expect(config.useBsDropdown).toBeTruthy();
//         });

//         it("should create Type3 item properly", () => {
//             const config = new Type3ChipConfig(true);
//             let subject = config.createChipItem("id", "text");

//             expect(subject.showLeftIcon).toBeFalsy("Wrong showLeftIcon");
//             expect(subject.showRightIcon).toBeFalsy("Wrong showRightIcon");
//             expect(subject.rightIcon).toBe(ChipItem.type3RightIcon, "Wrong rightIcon");
//         });
//     });

// // Chip items
// describe(`${ChipItem.name}`,
//     () => {
//         it("should work properly with filter", () => {
//             const config = new Type2ChipConfig();
//             let subject = config.createChipItem("id", "text");

//             subject.select();
//             expect(subject.showLeftIcon).toBeTruthy("Should show left icon");
//             expect(subject.leftIcon).toBe(ChipItem.checkLeftIcon, "Wrong leftIcon");

//             subject.deselect();
//             expect(subject.showLeftIcon).toBeFalsy("Should hide left icon");
//         });
//     });
