import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ComponentFixture, TestBed, async } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';

import { TestHelper } from '../../../../test/TestHelper';
import { TwineCommonModule } from '../../../common/twine-common.module';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';

import { WbsRowComponent } from './wbs-row';
import { WbsType as WbsTypeVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype';
import { Item as ItemVM } from 'libs/twine-libraries/src/lib/models/viewmodel/item';
import { Wbs as WbsVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbs';
import { Key } from '@grapecity/wijmo';
import { SimpleChange } from '@angular/core';
import { Subject, of, Subscription } from 'rxjs';
import { compose } from '@ngrx/store';
import { SnackbarService } from '../../../common/snackbar/SnackbarService';
import { WbsHierarchy as WbsHierarchyVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbshierarchy';
import { CostLibraryItemService } from '@hcworkspace/twine-persist';
import { cold } from 'jasmine-marbles';

xdescribe(WbsRowComponent.name, () => {
  const itemServiceStub = <any>{
    update(id, patch) {
      return of([]);
    }
  };

  let comp: WbsRowComponent;
  let fixture: ComponentFixture<WbsRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [WbsRowComponent],
      imports: [FormsModule, HttpClientModule, MatIconModule, TwineCommonModule],
      providers: [
        { provide: TwinePersistConfigService, useValue: { costLibraryURI: 'http://localhost:49792/costlibraries' } },
        { provide: CostLibraryItemService, useFactory: () => itemServiceStub }
      ]
    });
  }));

  beforeEach(() => {
    // NOTE: This doesn't quite work yet.  The icon collections use webpack inline
    // loader to get the SVG, but that doesn't run in karma so the icons are empty.
    // This results in some logged errors getting an icon by name.  Not sure how
    // to fix, but it doesn't break the test so ignoring it for now.
    //WizardSvgIconCollection.register(
    //    TestBed.get(MatIconRegistry) as MatIconRegistry,
    //    TestBed.get(DomSanitizer) as DomSanitizer);

    fixture = TestBed.createComponent(WbsRowComponent);
    comp = fixture.componentInstance;

    // set up the component's inputs
    // TODO: Fix these
    //comp.library = new LibraryDataVM();

    //comp.library.systemWbsTypes = [];
    let wt = new WbsTypeVM();
    wt.id = '1';
    wt.code = 'abc';
    wt.name = 'abc';
    wt.wbses = [];

    let wt1 = new WbsTypeVM();
    wt1.id = '2';
    wt1.code = 'des';
    wt1.name = 'des';
    wt1.wbses = [];

    let wbsType1 = new WbsTypeVM();
    wbsType1.id = '2';
    wbsType1.code = '002';
    wbsType1.name = 'wbsType2';

    let wbsType = new WbsTypeVM();
    wbsType.id = '0001';
    wbsType.code = 'abc';
    wbsType.name = 'wbsType';

    let wbses = new WbsVM();
    wbses.id = '0001';
    wbses.code = '00wbses';
    wbses.name = 'Agent';
    wbses.wbsType = new WbsTypeVM();
    wbses.wbsType = wbsType;
    wbses.parent = new WbsVM();
    wbses.parent.id = '2';

    let wbses1 = new WbsVM();
    wbses1.id = '2';
    wbses1.code = 'wbs';
    wbses1.name = 'Agent';
    wbses1.wbsType = new WbsTypeVM();
    wbses1.wbsType = wbsType1;
    wbses1.parent = new WbsVM();
    //swbses1.parent.id = '101';

    wbsType.wbses = [wbses, wbses1];
    wbsType1.wbses = [wbses, wbses1];

    let wbsVM = new WbsVM();
    wbsVM.id = '0001';
    wbsVM.code = '00Child';
    wbsVM.name = 'Agent';
    wbsVM.wbsType = wbsType;

    let wbs = new WbsVM();
    //wbs.id = '3';
    wbs.code = '00Head';
    wbs.name = 'Agent';
    wbs.wbsType = wbsType;
    wbs.parent = new WbsVM();
    wbs.parent = wbsVM;

    let wbs1 = new WbsVM();
    wbs1.id = '01';
    wbs1.code = '00Trump';
    wbs1.name = 'Agent Orange';
    wbs1.wbsType = wbsType;
    wbs1.parent = new WbsVM();
    wbs1.parent.id = 'abc';
    wbs1.parent = wbs;
    wt.wbses.push(wbs1);
    wt1.wbses.push(wbs1);
    wbses.parent = wbs1;

    let wbs2 = new WbsVM();
    wbs2.id = '02';
    wbs2.code = '007';
    wbs2.name = 'James Bond';
    wbs2.wbsType = wbsType;
    wbs2.parent = new WbsVM();
    wbs2.parent = wbs;
    wbs2.parent.code = 'des';
    wt.wbses.push(wbs2);
    wt1.wbses.push(wbs2);

    let wbsTyp = new WbsTypeVM();
    wbsTyp.id = '001';
    wbsTyp.code = '1';
    wbsTyp.name = 'wbs type';
    wbsTyp.wbses = [wbses, wbses1];

    wt.wbsHierarchy = new WbsHierarchyVM();
    wt.wbsHierarchy.wbsTypes = [{...wbsTyp},{ ...wbsType1 }, { ...wbsType }];
    comp.wbsType = { ...wt };
    wbsType.wbses[0].wbsType=comp.wbsType.wbsHierarchy.wbsTypes[2];
    
    comp.item = new ItemVM();
    comp.item.wbses = { 'abc': wbs1, 'des': wbs2 };
    //let wbses = comp.wbses; //force creation of the internal (private) structures

    fixture.detectChanges();
    comp.ngOnChanges({ item: new SimpleChange(undefined, undefined, undefined) });
    comp.ngOnChanges({ item: new SimpleChange(undefined, true, undefined) });
  });


  it('should create', () => {
    expect(comp).toBeTruthy();
  });

  it('should call ngOninit', () => {
    comp.collapseChildWbsLists = new Subject();
    comp.initDropDown({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '0001');
    comp.ngOnInit();
    comp.collapseChildWbsLists.next(true);
  })

  it('should have default UI items', () => {
    const helper = new TestHelper(fixture.debugElement);
    // Uncomment it to see element
    fixture.detectChanges();
    console.log(fixture.debugElement.nativeElement)
    // Must have these
    helper.mustHaveIds([`wbs${comp.wbses[1].wbsType.id}`]);
  });

  it('should display choices in a dropdown', () => {
    fixture.detectChanges();
    const helper = new TestHelper(fixture.debugElement);
    helper.cantHaveIds([`droplist${comp.wbses[1].wbsType.id}`]);
    comp.initDropDown({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '001');
    fixture.detectChanges();
    helper.mustHaveIds([`droplist${comp.wbses[0].wbsType.id}`]);

    comp.initDropDown({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '2');
    fixture.detectChanges();
    helper.mustHaveIds([`droplist${comp.wbses[1].wbsType.id}`]);

    comp.initDropDown({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '0001');
    fixture.detectChanges();
    helper.mustHaveIds([`droplist${comp.wbses[2].wbsType.id}`]);

  });

  it('should select a choice from the dropdown', () => {
    comp.expandOrCollapse(null, '0001');

    const helper = new TestHelper(fixture.debugElement);
    comp.expandOrCollapse({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '0001');

    comp.initDropDown({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '0001');
    fixture.detectChanges();
    
    comp.expandOrCollapse({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '0001');
    fixture.detectChanges();

    //helper.mustHaveIds([`droplist${comp.wbses[2].wbsType.id}`]);

    let service=TestBed.get(CostLibraryItemService);
    let spy=spyOn(service,'update');
    let error = "Error selecting wbs";
    const response = cold("#", null, { error: 'Error' })
    spy.and.returnValue(response);
    spyOn(window.console, 'log').and.returnValue(<any>{ log: error });
    comp.selectWbs('0001', '00wbses Agent');

    spy.and.returnValue(of(true));
    comp.selectWbs('0001', '00wbses Agent');
    fixture.detectChanges();

    helper.cantHaveIds([`droplist${comp.wbses[2].wbsType.id}`]);

    let wbsinput = document.getElementById(`wbs${comp.wbses[0].wbsType.id}`);
    expect(wbsinput).toBeTruthy();
    //expect(wbsinput.innerText == "des Agent").toBeTruthy();
    expect(comp.item.wbses['abc'].name == "Agent").toBeTruthy();
    comp.wbsType.wbsHierarchy.wbsTypes[2].wbses[0].wbsType.id='2';
    //comp.selectWbs('0001', '00wbses Agent');
    comp.selectWbs('001', 'wbs Agent');
    comp.selectWbs('2', '00wbses Agent');

    comp.wbsType.wbsHierarchy.wbsTypes[2].wbses[0].wbsType.id='0001';
    comp.wbsType.wbsHierarchy.wbsTypes[2].wbses[0].id=null;
    comp.selectWbs('0001', '00wbses Agent');
    comp.selectWbs('2', '00wbses Agent');

    fixture.detectChanges();

    helper.cantHaveIds([`droplist${comp.wbses[1].wbsType.id}`]);

    wbsinput = document.getElementById(`wbs${comp.wbses[1].wbsType.id}`);
    expect(wbsinput).toBeTruthy();
    expect(comp.item.wbses['abc'].name == "Agent").toBeTruthy();

  });

  it('should unassign a wbs', () => {
    const helper = new TestHelper(fixture.debugElement);

    comp.selectWbs('0001', comp.unassignText);
    fixture.detectChanges();

    helper.cantHaveIds([`droplist${comp.wbses[2].wbsType.id}`]);

    let wbsinput = document.getElementById(`wbs${comp.wbses[2].wbsType.id}`);
    expect(wbsinput).toBeTruthy();
    //expect(wbsinput.innerText == '').toBeTruthy();
    expect(!comp.item.wbses['abc'] || !comp.item.wbses['abc'].id).toBeTruthy();
  });

  it('should filter wbs on typing', () => {
    const helper = new TestHelper(fixture.debugElement);
    let id = '01';
    comp.filterWbs(id);

    id = '0001';
    comp.initDropDown(null, '0001');
    comp.filterWbs(id);
    comp.wbsType.wbsHierarchy.wbsTypes[2].code='001';
    fixture.detectChanges();

    let wbsinput = document.getElementById(`wbs${id}`);
    expect(wbsinput).toBeTruthy();
    helper.mustHaveIds([`droplist${id}`]);

  });

  it('Should move along the list on key up and down', () => {
    const helper = new TestHelper(fixture.debugElement);
   
    let wbsinput = document.getElementById(`wbs0001`) as EventTarget;
    comp.onkeydown({ key: "shift", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "tab", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "down", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "up", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "enter", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "ctrl", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);

    fixture.detectChanges();
    comp.initDropDown({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '0001');
    fixture.detectChanges();
    helper.mustHaveIds([`droplist${comp.wbses[2].wbsType.id}`]);


    comp.onkeydown({ key: "tab", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "shift", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "up", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "down", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "up", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "enter", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);
    comp.onkeydown({ key: "ctrl", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);

    fixture.detectChanges();
    //expect().
  })

  it('Should compare wbs', () => {
    let wbs1 = new WbsVM();
    let wbs2 = new WbsVM();
    expect(comp.compareWbs(wbs1, wbs2)).toBe(0);

    wbs1.code = '1';
    wbs2.code = '0';
    expect(comp.compareWbs(wbs1, wbs2)).toBe(1);

    wbs1.code = '1';
    wbs2.code = '2';
    expect(comp.compareWbs(wbs1, wbs2)).toBe(-1);

    wbs1 = new WbsVM();
    wbs1.name = '1';

    wbs2 = new WbsVM();
    wbs2.name = '0';
    expect(comp.compareWbs(wbs1, wbs2)).toBe(1);

    wbs1.name = '1';
    wbs2.name = '2';
    expect(comp.compareWbs(wbs1, wbs2)).toBe(-1);
  })

  it('On wbs cell click', () => {
    comp.clickWbsCell(null);

    let event = { cancelBubble: false, stopPropagation: () => { } } as MouseEvent;
    comp.clickWbsCell(event);
    expect(event.cancelBubble).toBeTruthy();
  })

  it('Shouls show snackbar', () => {
    let snackbarService = TestBed.get(SnackbarService);
    let spy = spyOn(snackbarService, 'show');
    comp.showSnackbar('Hi', null);
    expect(spy).toHaveBeenCalled();
  })

  it('Shouls show snackbar', () => {
    let snackbarService = TestBed.get(SnackbarService);
    let spy = spyOn(snackbarService, 'show');
    comp.showSnackbarError('Hi', null);
    expect(spy).toHaveBeenCalled();
  })

  it('Should loose focus', () => {
    fixture.detectChanges();
    let spy = spyOn(comp.collapseLists, 'emit');
    let wbsinput = document.getElementById(`wbs0001`) as EventTarget;
    comp.initDropDown({ cancelBubble: false, stopPropagation: () => { } } as MouseEvent, '0001');
    comp.onkeydown({ key: "down", target: wbsinput, preventDefault: () => { } } as KeyboardEvent);

    comp.loseFocus({} as FocusEvent, '0001');
    expect(spy).toHaveBeenCalled();
  })

  it('shouldcheck whether the wbs Has Complete Path', () => {

    let wbs1 = new WbsVM();
    wbs1.id = '01';
    wbs1.code = '00Trump';
    wbs1.name = 'Agent Orange';
    wbs1.wbsType = comp.wbsType.wbsHierarchy.wbsTypes[1];

    comp.wbsHasCompletePath(wbs1);

    wbs1 = new WbsVM();
    wbs1.id = '01';
    wbs1.code = '00Trump';
    wbs1.name = 'Agent Orange';
    wbs1.wbsType = comp.wbsType.wbsHierarchy.wbsTypes[0];
    comp.wbsHasCompletePath(wbs1);

  })

  //   // TODO: More? Hierarchical?
}); 
