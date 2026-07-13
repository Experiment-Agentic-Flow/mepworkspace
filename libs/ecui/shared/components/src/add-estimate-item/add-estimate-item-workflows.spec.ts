import { fakeAsync, tick, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { By } from '@angular/platform-browser';
import { BrowserListItem, BrowserSingleSelectData } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { AddEstimateItemComponent } from './add-estimate-item.component';
import { TakeoffItemsComponent } from './takeoff-items/takeoff-items.component';
import {
  loadAddEstimateItemFixture,
  setupAddEstimateItemMocksBeforeEachAsync,
} from './add-estimate-item-dependencies-mocker.test-utils';
import {
  TakeoffOkClickedPayload,
  validateTakeoffOutput,
  exportTakeoffOutputToTestReportsFile,
} from './add-estimate-item-takeoff-validator.test-utils';
import {
  validateEstimateItemsOutput,
  exportEstimateItemsOutputToTestReportsFile,
} from './add-estimate-item-estimateitems-validator.test-utils';

/**
 * High level integration tests for the AddEstimateItemComponent workflows: JSON fixtures feed the
 * mocked services, the user's choices are simulated through the same handler methods the template
 * binds, and the resulting takeoff list is validated against expected JSON fixtures - both the raw
 * okClicked payload and its toEstimateItem() conversion (see the two validator test-utils files).
 */
describe('AddEstimateItemComponent workflows', () => {
  // Flip to true to (re)generate the expected baselines into testreports/takeoff-output/, review
  // them, copy the *-expected.json files into ./scenarios, then flip back to false.
  const GENERATE_BASELINES = false;

  beforeEach(async () => {
    await setupAddEstimateItemMocksBeforeEachAsync();
  });

  it('browser1-scenario1-items-basic: open dialog, double-click two items, confirm', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    // the dialog is "open": user settings selected the concrete library, browsing items by "none"
    expect(component.selectedCostLibraryId).toBe('lib-concrete');
    expect(component.browsingForItems).toBe(true);
    expect(component.displayedItemsOrAssemblies.map((i) => i.code)).toEqual(['0330', '0320', '0752', '0331', '0332']);

    // the user double-clicks two items in the browser list; each add updates takeoffList
    // synchronously and only queues a 0ms takeoff-list scroll setTimeout
    doubleClickItem(component, '0330');
    doubleClickItem(component, '0320');
    tick(); // flush the scroll timers so fakeAsync ends with an empty timer queue

    expect(component.takeoffList.map((t) => t.code)).toEqual(['0330', '0320']);

    const emitted = confirmAndCapture(component);
    expect(component.takeoffList.length).toBe(0); // the dialog clears its list after emitting

    // spot-checks
    expect(emitted.takeoffItems.map((t) => t.code)).toEqual(['0330', '0320']);
    expect(emitted.takeoffItems.every((t) => t.isItem && !t.isAssembly)).toBe(true);
    expect(emitted.takeoffItems.every((t) => t.costLibraryId === 'lib-concrete')).toBe(true);
    expect(emitted.takeoffItems[0].workBreakDownIds).toEqual({ 'CSI#1': 'wbs-div-03' });
    expect(emitted.attributeWbsTypeIds).toEqual([]);

    checkWorkflowOutputs('browser1-scenario1-items-basic', emitted, data.costTypes);
  }));

  it('browser1-scenario2-wbs-navigation: organize by hierarchy, click a WBS node, add filtered item', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    // the user switches the "organize by" dropdown from None to the CSI hierarchy
    component.organizeByWbsChanged('wbsh-csi', true);
    tick();

    // the WBS tree now offers the three divisions (plus the built-in "unassigned" bucket);
    // nothing is shown in the item list until a node is picked
    const divisionIds = component.flatWbsItems.filter((w) => !w.isUnassignedWbsItem).map((w) => w.id);
    expect(divisionIds).toEqual(['wbs-div-03', 'wbs-div-07', 'wbs-div-09']);

    // the user clicks the roofing division (07); only items assigned to it remain in the list
    const roofingDivision = component.flatWbsItems.find((w) => w.id === 'wbs-div-07');
    component.onWbsItemClicked(roofingDivision);
    tick();

    expect(component.selectedWbsItem.id).toBe('wbs-div-07');
    expect(component.displayedItemsOrAssemblies.map((i) => i.code)).toEqual(['0752']);

    // the user adds the item found under that WBS node
    doubleClickItem(component, '0752');
    tick();

    expect(component.takeoffList.map((t) => t.code)).toEqual(['0752']);

    const emitted = confirmAndCapture(component);
    expect(emitted.takeoffItems[0].workBreakDownIds).toEqual({ 'CSI#1': 'wbs-div-07' });

    checkWorkflowOutputs('browser1-scenario2-wbs-navigation', emitted, data.costTypes);
  }));

  it('browser1-scenario3-switch-library-costcenter: switch library + cost center, add item', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    // the user picks the Finishes library scoped to its "East" cost center from the library dropdown
    component.onCostLibraryListSelectionChanged('lib-finishes@cc-east');
    tick();

    expect(component.selectedCostLibraryId).toBe('lib-finishes');
    expect(component.selectedCostCenterId).toBe('cc-east');
    expect(component.displayedItemsOrAssemblies.map((i) => i.code)).toEqual(['0965']);

    doubleClickItem(component, '0965');
    tick();

    const emitted = confirmAndCapture(component);
    expect(emitted.takeoffItems[0].costLibraryId).toBe('lib-finishes');
    expect(emitted.takeoffItems[0].costCenterId).toBe('cc-east');

    checkWorkflowOutputs('browser1-scenario3-switch-library-costcenter', emitted, data.costTypes);
  }));

  it('browser1-scenario4-edit-description: edit the takeoff-list description before confirming', fakeAsync(() => {
    const { fixture, component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    doubleClickItem(component, '0330');
    tick();
    fixture.detectChanges(); // render the takeoff-list rows so the row components exist

    // the user edits the description inline; the row component commits the edit back to the item
    const editedText = 'Concrete slab on grade, 4 inch - loading dock';
    editTakeoffDescription(fixture, '0330', editedText);

    const emitted = confirmAndCapture(component);
    expect(emitted.takeoffItems[0].description).toBe(editedText);
    expect(emitted.takeoffItems[0].code).toBe('0330'); // code is unchanged by a description edit

    checkWorkflowOutputs('browser1-scenario4-edit-description', emitted, data.costTypes);
  }));

  it('browser1-scenario5-attributes: enable a WBS attribute, add item, confirm', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    // the dialog offers the CSI hierarchy as an attribute the user can apply to added items
    expect(component.attributes.map((a) => a.wbsHierarchy.id)).toEqual(['wbsh-csi']);
    component.attributes[0].included = true;

    doubleClickItem(component, '0330');
    tick();

    const emitted = confirmAndCapture(component);
    expect(emitted.attributeWbsTypeIds).toEqual(['wbsh-csi']);

    checkWorkflowOutputs('browser1-scenario5-attributes', emitted, data.costTypes);
  }));

  it('browser1-scenario6-single-select: double-click emits immediately with one item', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1', (c) => {
      // callers such as the graphical-takeoff calculator host the dialog in single-select mode
      c.singleSelectData = new BrowserSingleSelectData();
    });

    expect(component.singleSelect).toBe(true);
    expect(component.displayedItemsOrAssemblies.map((i) => i.code)).toEqual(['0330', '0320', '0752', '0331', '0332']);

    // in single-select a double-click confirms immediately - no takeoff list, one emission
    let emissions = 0;
    let emitted: TakeoffOkClickedPayload;
    const sub = component.okClicked.subscribe((event) => {
      emissions++;
      emitted = event;
    });
    doubleClickItem(component, '0320');
    tick();
    sub.unsubscribe();

    expect(emissions).toBe(1);
    expect(emitted.takeoffItems.map((t) => t.code)).toEqual(['0320']);
    expect(component.takeoffList.length).toBe(0);

    checkWorkflowOutputs('browser1-scenario6-single-select', emitted, data.costTypes);
  }));

  it('browser1-scenario7-assembly-no-picks: add an assembly whose members are all fixed items', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    // the user switches from items to assemblies
    component.onBrowseForAssemblies();
    tick();
    expect(component.browsingForAssemblies).toBe(true);
    expect(component.displayedItemsOrAssemblies.map((i) => i.code)).toEqual(['A-100', 'A-200', 'A-300', 'A-400']);

    // double-clicking the all-fixed-member assembly resolves it with no picker wizard
    doubleClickItem(component, 'A-100');
    tick();

    expect(isPickDialogOpen(component)).toBe(false);
    expect(component.takeoffList.map((t) => t.code)).toEqual(['A-100']);

    const added = component.takeoffList[0];
    expect(added.isAssembly).toBe(true);
    // both fixed members auto-resolve to their referenced cost library items, in member order
    expect(added.assemblyMembersResolved.map((m) => m?.id)).toEqual(['item-concrete-slab', 'item-rebar']);

    const emitted = confirmAndCapture(component);
    expect(membersResolved(emitted, 0).map((m) => m?.code)).toEqual(['0330', '0320']);

    checkWorkflowOutputs('browser1-scenario7-assembly-no-picks', emitted, data.costTypes);
  }));

  it('browser1-scenario8-assembly-pick-wizard: pick one member, skip another, finish', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    component.onBrowseForAssemblies();
    tick();

    // double-clicking the pickable assembly opens the member-picker wizard (a nested dialog)
    doubleClickItem(component, 'A-200');
    tick();

    const picker = (component as any).assemblyMemberPicker;
    expect(isPickDialogOpen(component)).toBe(true);

    // step 1 (PickItem): the picker offers the whole library; Back is hidden on the first step
    expect(picker.pickBrowserSingleSelectData.showBackButton).toBe(false);
    expect(picker.pickBrowserSingleSelectData.costLibraryItems.map((i: { id: string }) => i.id)).toEqual([
      'item-concrete-slab',
      'item-rebar',
      'item-roof-membrane',
      'item-concrete-3000',
      'item-concrete-4000',
    ]);

    // the user picks the roof membrane for the slab-type member (the nested browser emits okClicked,
    // which the parent handles via pickChooseFinishButtonClicked)
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [{ id: 'item-roof-membrane' }] });

    // step 2 (PickList): Back is now available; the user skips this member
    expect(picker.pickBrowserSingleSelectData.showBackButton).toBe(true);
    (component as any).skipButtonClicked();

    // summary step: the user finishes, which appends the resolved assembly to the takeoff list
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [] });
    tick();

    expect(isPickDialogOpen(component)).toBe(false);
    expect(component.takeoffList.map((t) => t.code)).toEqual(['A-200']);

    const emitted = confirmAndCapture(component);
    const resolved = membersResolved(emitted, 0);
    expect(resolved[0]?.code).toBe('0752'); // picked roof membrane
    expect(resolved[1]).toBeUndefined(); // skipped accessory stays an aligned undefined slot

    checkWorkflowOutputs('browser1-scenario8-assembly-pick-wizard', emitted, data.costTypes);
  }));

  it('browser1-scenario9-assembly-lookup-back: choose a spec value, go back, re-choose, finish', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    component.onBrowseForAssemblies();
    tick();

    // the lookup assembly is driven by a "Strength" spec variable (default 3000 psi)
    doubleClickItem(component, 'A-300');
    tick();

    const picker = (component as any).assemblyMemberPicker;
    expect(isPickDialogOpen(component)).toBe(true);
    // step 1 (Lookup): the picker offers the variable's choices; Back hidden on the first step
    expect(picker.pickBrowserSingleSelectData.showBackButton).toBe(false);
    expect(picker.pickBrowserSingleSelectData.costLibraryItems.map((i: { id: string }) => i.id)).toEqual(['3000', '4000']);
    expect(picker.pickBrowserSingleSelectData.initializeToItemId).toBe('3000'); // the default value

    // the user chooses 4000 psi, which advances to the summary
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [{ id: '4000' }] });
    expect(picker.pickBrowserSingleSelectData.showBackButton).toBe(true); // Back is offered on the summary

    // the user goes Back to the lookup step and changes the choice to 3000 psi
    (component as any).backButtonClicked();
    expect(picker.pickBrowserSingleSelectData.showBackButton).toBe(false); // back on the first step
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [{ id: '3000' }] });

    // finish from the summary
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [] });
    tick();

    expect(isPickDialogOpen(component)).toBe(false);
    expect(component.takeoffList.map((t) => t.code)).toEqual(['A-300']);

    const emitted = confirmAndCapture(component);
    // the final choice (3000) resolves the lookup member to the 3000 psi ready-mix item
    expect(specResolved(emitted, 0)).toEqual([3000]);
    expect(membersResolved(emitted, 0).map((m) => m?.code)).toEqual(['0331']);

    checkWorkflowOutputs('browser1-scenario9-assembly-lookup-back', emitted, data.costTypes);
  }));

  it('browser1-scenario10-multi-assembly: add two pickable assemblies at once, drive both wizards', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    component.onBrowseForAssemblies();
    tick();

    // the user multi-selects two pickable assemblies and adds them in one action
    const kit = libraryAssembly(component, 'A-200');
    const mix = libraryAssembly(component, 'A-300');
    component.addItemToTakeoffList([kit, mix]);
    tick();

    // the wizard resolves the first assembly (A-200: pick the slab type, skip the accessory)
    expect(isPickDialogOpen(component)).toBe(true);
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [{ id: 'item-concrete-slab' }] });
    (component as any).skipButtonClicked();
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [] }); // finish A-200 -> advances to A-300

    // the wizard is still open, now resolving the second assembly (A-300: choose 4000 psi)
    expect(isPickDialogOpen(component)).toBe(true);
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [{ id: '4000' }] });
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [] }); // finish A-300
    tick();

    expect(isPickDialogOpen(component)).toBe(false);
    expect(component.takeoffList.map((t) => t.code)).toEqual(['A-200', 'A-300']);

    const emitted = confirmAndCapture(component);
    expect(membersResolved(emitted, 0)[0]?.code).toBe('0330'); // A-200 picked slab
    expect(membersResolved(emitted, 0)[1]).toBeUndefined(); // A-200 skipped accessory
    expect(specResolved(emitted, 1)).toEqual([4000]); // A-300 chose 4000 psi
    expect(membersResolved(emitted, 1).map((m) => m?.code)).toEqual(['0332']);

    checkWorkflowOutputs('browser1-scenario10-multi-assembly', emitted, data.costTypes);
  }));

  it('browser1-scenario11-mixed-and-cancel: cancel an in-flight assembly, keep the resolved item', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    // a plain item and a pickable assembly are added together (e.g. a multi-select drag)
    const slab = libraryItem(component, '0330');
    component.onBrowseForAssemblies();
    tick();
    const kit = libraryAssembly(component, 'A-200');

    component.addItemToTakeoffList([slab, kit]);
    tick();

    // the assembly needs resolution so the wizard opens; nothing is committed to the list yet
    expect(isPickDialogOpen(component)).toBe(true);
    expect(component.takeoffList.length).toBe(0);

    // the user cancels the assembly mid-wizard - the already-resolved plain item must survive
    // (MEPTW-6640), only the in-flight assembly is discarded
    (component as any).closePickDialogButtonClicked();
    tick();

    expect(isPickDialogOpen(component)).toBe(false);
    expect(component.takeoffList.map((t) => t.code)).toEqual(['0330']);

    const emitted = confirmAndCapture(component);
    expect(emitted.takeoffItems.map((t) => t.code)).toEqual(['0330']);
    expect(emitted.takeoffItems[0].isItem).toBe(true);

    checkWorkflowOutputs('browser1-scenario11-mixed-and-cancel', emitted, data.costTypes);
  }));

  it('browser1-scenario12-duplicate: duplicate a takeoff item N times, confirm', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    doubleClickItem(component, '0330');
    tick();

    // the user opens the duplicate dialog for the row, enters a count of 2 and confirms it -
    // driving the same handler the confirm-modal's OK button is wired to
    const item = component.takeoffList[0];
    (component as any).duplicateItem = item;
    component.numberConfig.logic.setInitialValue(2);
    (component as any).duplicateItemOk();

    // the original plus two duplicates
    expect(component.takeoffList.map((t) => t.code)).toEqual(['0330', '0330', '0330']);

    const emitted = confirmAndCapture(component);
    expect(emitted.takeoffItems.map((t) => t.code)).toEqual(['0330', '0330', '0330']);

    checkWorkflowOutputs('browser1-scenario12-duplicate', emitted, data.costTypes);
  }));

  it('browser1-scenario13-assembly-empty-picklist: skip an unresolvable pick list, finish', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    component.onBrowseForAssemblies();
    tick();

    // A-400 has a fixed panel member and a pick-list member whose items are not in the library
    doubleClickItem(component, 'A-400');
    tick();

    const picker = (component as any).assemblyMemberPicker;
    expect(isPickDialogOpen(component)).toBe(true);
    // the pick-list resolves to no offered items, so the picker shows the empty-list status message
    expect(picker.pickBrowserSingleSelectData.singleSelectStatusMessage).toBe('addFromCostLibraryBrowser.pickListIsEmpty');

    // the only thing the user can do is skip it, then finish from the summary
    (component as any).skipButtonClicked();
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [] });
    tick();

    expect(isPickDialogOpen(component)).toBe(false);
    expect(component.takeoffList.map((t) => t.code)).toEqual(['A-400']);

    const emitted = confirmAndCapture(component);
    const resolved = membersResolved(emitted, 0);
    expect(resolved[0]?.code).toBe('0752'); // fixed panel member auto-resolved
    expect(resolved[1]).toBeUndefined(); // skipped empty pick list

    checkWorkflowOutputs('browser1-scenario13-assembly-empty-picklist', emitted, data.costTypes);
  }));

  it('browser1-scenario14-assembly-lookup-skip: skip the lookup member, no item resolves', fakeAsync(() => {
    const { component, data } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

    component.onBrowseForAssemblies();
    tick();

    doubleClickItem(component, 'A-300');
    tick();

    // instead of choosing a spec value the user skips the lookup member entirely
    (component as any).skipButtonClicked();
    (component as any).pickChooseFinishButtonClicked({ takeoffItems: [] }); // finish from the summary
    tick();

    expect(isPickDialogOpen(component)).toBe(false);
    expect(component.takeoffList.map((t) => t.code)).toEqual(['A-300']);

    const emitted = confirmAndCapture(component);
    // a skipped spec variable leaves nothing to match, so the lookup member stays unresolved
    // (MEPTW-5430 AC14: no previously-matched item survives a no-match)
    expect(specResolved(emitted, 0)).toEqual([undefined]);
    expect(membersResolved(emitted, 0)).toEqual([undefined]);

    checkWorkflowOutputs('browser1-scenario14-assembly-lookup-skip', emitted, data.costTypes);
  }));

  // Phase 5: browsing/editing/dialog behaviors that don't warrant a full two-layer baseline -
  // they assert component state or emissions directly (search, remove, dialog buttons, multi-select,
  // WBS double-click, attribute removal, load failure, and the browse-mode/single-select inputs).
  describe('browsing, editing and dialog actions', () => {
    it('searching while organized by a hierarchy groups results under WBS header rows, and a header jumps to that node', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      component.organizeByWbsChanged('wbsh-csi', true);
      tick();

      // "concrete" matches the slab and the two ready-mix items, all in division 03
      component.searchText = 'concrete';
      component.onSearchGo();
      tick();

      expect(component.showingItemsAndAssembliesListSearchResults).toBe(true);
      // results are grouped: at least one WBS-header row precedes the matching items
      expect(component.displayedItemsOrAssemblies.some((i) => i.isWbsItemHeader)).toBe(true);
      const matchCodes = component.displayedItemsOrAssemblies.filter((i) => !i.isWbsItemHeader).map((i) => i.code);
      expect(matchCodes).toEqual(expect.arrayContaining(['0330', '0331', '0332']));

      // invoking a header row jumps to that WBS node and leaves the search-results view
      const header = component.displayedItemsOrAssemblies.find((i) => i.isWbsItemHeader);
      component.onBrowserListItemDoubleClicked(header);
      tick();

      expect(component.showingItemsAndAssembliesListSearchResults).toBe(false);
      expect(component.selectedWbsItem).toBeTruthy();
    }));

    it('pressing Enter on a browser row adds it to the takeoff list', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      const slab = component.displayedItemsOrAssemblies.find((i) => i.code === '0330');
      component.onKeyDownSelectedBrowserListItems({ key: KeyboardEventKey.Enter } as KeyboardEvent, slab, 0);
      tick();

      expect(component.takeoffList.map((t) => t.code)).toEqual(['0330']);
    }));

    it('browsing assemblies then switching back to items restores the item list', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      component.onBrowseForAssemblies();
      tick();
      expect(component.browsingForAssemblies).toBe(true);

      component.onBrowseForItems();
      tick();
      expect(component.browsingForItems).toBe(true);
      expect(component.displayedItemsOrAssemblies.map((i) => i.code)).toEqual(['0330', '0320', '0752', '0331', '0332']);
    }));

    it('the duplicate trigger arms the duplicate item and resets the count to the minimum', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      doubleClickItem(component, '0330');
      tick();
      const item = component.takeoffList[0];

      // the row's duplicate button opens the confirm modal via getDuplicatedTakeoffItem
      component.getDuplicatedTakeoffItem(item);

      expect((component as any).duplicateItem).toBe(item);
      expect(component.numberConfig.logic.integerValue).toBe(1); // reset to the minimum count
    }));

    it('takeoff-pane multi-select (ctrl-click) tracks the selected rows', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      doubleClickItem(component, '0330');
      doubleClickItem(component, '0320');
      tick();
      const [first, second] = component.takeoffList;

      component.onTakeoffRowSelection(first, { shiftKey: false, ctrlKey: false });
      component.onTakeoffRowSelection(second, { shiftKey: false, ctrlKey: true });

      expect(component.selectedTakeoffItems.map((t) => t.code)).toEqual(['0330', '0320']);
    }));

    it('Escape cancels the dialog in single-select mode', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1', (c) => {
        c.singleSelectData = new BrowserSingleSelectData();
      });

      let cancelled = false;
      component.cancelClicked.subscribe(() => (cancelled = true));
      (component as any).onDialogKeyUp({ key: KeyboardEventKey.Escape } as KeyboardEvent);

      expect(cancelled).toBe(true);
    }));

    it('deleting a WBS hierarchy while the dialog is open prunes its attribute', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');
      expect(component.attributes.map((a) => a.wbsHierarchy.id)).toEqual(['wbsh-csi']);

      // the dialog subscribes to wbsLoadSave delete events in wbsLoadSaveSetup()
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      wbsLoadSave.wbsHierarchyDeleted$.next('wbsh-csi');
      tick();

      expect(component.attributes.map((a) => a.wbsHierarchy.id)).toEqual([]);
    }));

    it('a new singleSelectData input re-applies via ngOnChanges', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');
      expect(component.singleSelect).toBe(false);

      const data = new BrowserSingleSelectData();
      component.singleSelectData = data;
      component.ngOnChanges({ singleSelectData: new SimpleChange(undefined, data, false) });

      expect(component.singleSelect).toBe(true);
    }));

    it('falls back to the default cost library when there are no saved settings', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1', undefined, {
        emptyUserSettings: true,
      });

      // no selectedCostLibraryId in settings -> applyUserAppData picks the isDefault library
      expect(component.selectedCostLibraryId).toBe('lib-concrete');
    }));

    it('attribute expand/collapse and the narrow-WBS-panel toggle run without error', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      expect((component as unknown as { narrowWbsPanel: boolean }).narrowWbsPanel).toBe(false);
      (component as any).toggleNarrowWbsPanel();
      expect((component as unknown as { narrowWbsPanel: boolean }).narrowWbsPanel).toBe(true);

      // accordion handlers are safe no-ops with a single attribute; assert they don't throw
      component.onExpandAttribute('wbsh-csi');
      component.onCollapseAttribute();
      expect(component.attributes.length).toBe(1);
    }));

    it('search filters the item list to matches, and clearing restores the full list', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      component.searchText = 'slab';
      component.onSearchGo();
      tick();

      expect(component.showingItemsAndAssembliesListSearchResults).toBe(true);
      const matches = component.displayedItemsOrAssemblies.filter((i) => !i.isWbsItemHeader).map((i) => i.code);
      expect(matches).toContain('0330'); // "...concrete slab on grade..."
      expect(matches).not.toContain('0752'); // roof membrane does not match "slab"

      component.onSearchClear();
      tick();

      expect(component.showingItemsAndAssembliesListSearchResults).toBe(false);
      expect(component.displayedItemsOrAssemblies.map((i) => i.code)).toEqual(['0330', '0320', '0752', '0331', '0332']);
    }));

    it('removing a takeoff item drops it from the list and the confirmed payload', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      doubleClickItem(component, '0330');
      doubleClickItem(component, '0320');
      tick();
      expect(component.takeoffList.map((t) => t.code)).toEqual(['0330', '0320']);

      component.getRemovedTakeoffItem(component.takeoffList[0]);
      expect(component.takeoffList.map((t) => t.code)).toEqual(['0320']);

      const emitted = confirmAndCapture(component);
      expect(emitted.takeoffItems.map((t) => t.code)).toEqual(['0320']);
    }));

    it('cancel / close / back buttons emit their events without emitting a takeoff list', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      let cancelEvent: unknown;
      let closed = false;
      let backed = false;
      let confirmed = false;
      component.cancelClicked.subscribe((e) => (cancelEvent = e));
      component.closeClicked.subscribe(() => (closed = true));
      component.backClicked.subscribe(() => (backed = true));
      component.okClicked.subscribe(() => (confirmed = true));

      component.onCancelDialog();
      (component as any).onCloseDialogButton();
      (component as any).onBackDialog();

      expect(cancelEvent).toEqual({ attributeWbsTypeIds: [] });
      expect(closed).toBe(true);
      expect(backed).toBe(true);
      expect(confirmed).toBe(false); // none of these confirm/emit the takeoff list
    }));

    it('multi-select (ctrl-click) adds all selected rows to the takeoff list', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      const slab = component.displayedItemsOrAssemblies.find((i) => i.code === '0330');
      const roof = component.displayedItemsOrAssemblies.find((i) => i.code === '0752');
      component.rowSelected({ shiftKey: false, ctrlKey: false }, slab);
      component.rowSelected({ shiftKey: false, ctrlKey: true }, roof);

      expect(component.selectedBrowserListItems.map((i) => i.code)).toEqual(['0330', '0752']);

      component.addItemToTakeoffList(component.selectedBrowserListItems);
      tick();
      expect(component.takeoffList.map((t) => t.code)).toEqual(['0330', '0752']);
    }));

    it('double-clicking a WBS node filters the item list the same as a single click', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      component.organizeByWbsChanged('wbsh-csi', true);
      tick();
      const concreteDivision = component.flatWbsItems.find((w) => w.id === 'wbs-div-03');
      (component as any).onWbsItemDoubleClicked(concreteDivision);
      tick();

      expect(component.selectedWbsItem.id).toBe('wbs-div-03');
      expect(component.displayedItemsOrAssemblies.map((i) => i.code)).toEqual(['0330', '0320', '0331', '0332']);
    }));

    it('removing an attribute clears it from attributeWbsTypeIds', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      component.attributeWbsTypeIds = ['wbsh-csi'];
      component.onRemoveAttribute('wbsh-csi');

      expect(component.attributeWbsTypeIds).toEqual([]);
    }));

    it('a failed initial load shows the load-failure empty state', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1', undefined, {
        failInitialLoad: true,
      });

      expect(component.emptyStateDataForItemsAndAssemblies.title).toBe('itemsOrAssembliesBrowser.loadingFailed');
      expect(component.loading).toBe(false);
    }));

    it('noBrowseForItems forces assembly browsing and hides the item/assembly radios', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1', (c) => {
        c.noBrowseForItems = true;
      });

      expect(component.browsingForAssemblies).toBe(true);
      expect((component as unknown as { showItemOrAssemblyRadios: boolean }).showItemOrAssemblyRadios).toBe(false);
    }));
  });

  // Phase 4: invariants for actions the UI prevents by disabling/hiding a control. Handler-level
  // tests bypass the DOM, so "the button won't click" is not self-enforcing. Each invariant is
  // checked two ways where a bypass could corrupt state: (A) assert the guard STATE the template
  // binds to (proving the control is disabled/hidden), and (B) invoke the guarded handler anyway
  // and assert the component stays coherent.
  describe('invariants (guarded / impossible actions)', () => {
    it('Back on the first pick step is hidden and a stray backButtonClicked() is a no-op', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');
      component.onBrowseForAssemblies();
      tick();
      doubleClickItem(component, 'A-200'); // opens the wizard on the first pick step
      tick();

      const picker = (component as any).assemblyMemberPicker;
      // (A) the template hides Back on the first step
      expect(picker.pickBrowserSingleSelectData.showBackButton).toBe(false);
      expect(picker.pickAssemblyMemberIndex).toBe(0);

      // (B) if Back is invoked anyway it must not step the index below 0 (moveToPreviousMember's
      // `if (this.pickAssemblyMemberIndex)` guard) - otherwise the next setup reads members[-1]
      (component as any).backButtonClicked();

      expect(picker.pickAssemblyMemberIndex).toBe(0);
      expect(isPickDialogOpen(component)).toBe(true);
      expect(picker.pickBrowserSingleSelectData.showBackButton).toBe(false);
    }));

    it('Confirm is disabled with an empty multi-select list and onConfirmDialog() emits nothing', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      // (A) nothing added yet -> the confirm button is disabled
      expect(confirmDisabled(component)).toBe(true);

      // (B) a stray confirm must not emit an empty takeoff list
      let emissions = 0;
      const sub = component.okClicked.subscribe(() => emissions++);
      component.onConfirmDialog();
      sub.unsubscribe();
      expect(emissions).toBe(0);

      // sanity: adding an item enables confirm, so the guard above is meaningful
      doubleClickItem(component, '0330');
      tick();
      expect(confirmDisabled(component)).toBe(false);
    }));

    it('Confirm is disabled in single-select with no selection and onConfirmDialog() emits nothing', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1', (c) => {
        c.singleSelectData = new BrowserSingleSelectData();
      });

      expect(component.singleSelect).toBe(true);
      expect(confirmDisabled(component)).toBe(true); // no row selected yet

      let emissions = 0;
      const sub = component.okClicked.subscribe(() => emissions++);
      component.onConfirmDialog();
      sub.unsubscribe();
      expect(emissions).toBe(0);
    }));

    it('the assembly summary step hides Skip and disables selection', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');
      component.onBrowseForAssemblies();
      tick();
      doubleClickItem(component, 'A-300'); // single lookup member
      tick();

      // advance past the one lookup step to the summary
      (component as any).pickChooseFinishButtonClicked({ takeoffItems: [{ id: '3000' }] });

      const summaryData = (component as any).assemblyMemberPicker.pickBrowserSingleSelectData;
      // (A) the summary is review-only: no Skip, no selectable rows, Back allowed
      expect(summaryData.showCancelButton).toBe(false);
      expect(summaryData.noSelect).toBe(true);
      expect(summaryData.showBackButton).toBe(true);
    }));

    it('a WBS header row can never reach the takeoff list (addItemToTakeoffList filters it out)', fakeAsync(() => {
      const { component } = loadAddEstimateItemFixture('scenarios/browser1', 'estimate-1');

      // group-header rows appear in the browser list when showing search results across WBS nodes;
      // they are not real items. Assert the gate that keeps them out rather than fabricating the
      // forbidden takeoff-list state.
      const headerRow = BrowserListItem.createFromWbsItemDto({ id: 'wbs-div-03', code: '03', name: 'Concrete' });
      const realItem = libraryItem(component, '0330');

      component.addItemToTakeoffList([headerRow, realItem]);
      tick();

      expect(component.takeoffList.map((t) => t.code)).toEqual(['0330']);
    }));
  });

  // --- helpers -------------------------------------------------------------------------------

  function confirmDisabled(component: AddEstimateItemComponent): boolean {
    return (component as unknown as { confirmButtonDisabled: boolean }).confirmButtonDisabled;
  }

  function doubleClickItem(component: AddEstimateItemComponent, code: string): void {
    const item = component.displayedItemsOrAssemblies.find((i) => i.code === code);
    expect(item).toBeDefined();
    component.onBrowserListItemDoubleClicked(item);
  }

  function libraryItem(component: AddEstimateItemComponent, code: string): BrowserListItem {
    const item = component.costLibraryItems.find((i) => i.code === code);
    expect(item).toBeDefined();
    return item;
  }

  function libraryAssembly(component: AddEstimateItemComponent, code: string): BrowserListItem {
    const assembly = component.costLibraryAssemblies.find((a) => a.code === code);
    expect(assembly).toBeDefined();
    return assembly;
  }

  // showingPickBrowserDialog is protected; the assembly wizard scenarios assert on it as the
  // integration-level signal that the (neutralized) nested pick dialog is open.
  function isPickDialogOpen(component: AddEstimateItemComponent): boolean {
    return (component as unknown as { showingPickBrowserDialog: boolean }).showingPickBrowserDialog;
  }

  // okClicked's payload is typed BrowserListItem[]; the added items are AddEstimateTakeoffItem,
  // which carries assemblyMembersResolved / assemblySpecVariablesResolved. Read them via structural
  // casts so this spec does not import from the estimates project (avoiding the components<->estimates cycle).
  function membersResolved(
    emitted: TakeoffOkClickedPayload,
    index: number
  ): ({ id: string; code: string; description: string } | undefined)[] {
    return (emitted.takeoffItems[index] as unknown as {
      assemblyMembersResolved: ({ id: string; code: string; description: string } | undefined)[];
    }).assemblyMembersResolved;
  }

  function specResolved(emitted: TakeoffOkClickedPayload, index: number): number[] {
    return (emitted.takeoffItems[index] as unknown as { assemblySpecVariablesResolved: number[] })
      .assemblySpecVariablesResolved;
  }

  function confirmAndCapture(component: AddEstimateItemComponent): TakeoffOkClickedPayload {
    let emitted: TakeoffOkClickedPayload;
    const sub = component.okClicked.subscribe((event) => (emitted = event));
    component.onConfirmDialog();
    sub.unsubscribe();
    expect(emitted).toBeDefined();
    return emitted;
  }

  // Drives the real inline-edit commit path: set the row's descriptionLogic value (what typing
  // does) then call descriptionEditingComplete() (what blur/enter does), which writes it back to
  // the takeoff item's description.
  function editTakeoffDescription(
    fixture: { debugElement: { queryAll: (q: unknown) => { componentInstance: TakeoffItemsComponent }[] } },
    code: string,
    newDescription: string
  ): void {
    const rows = fixture.debugElement.queryAll(By.directive(TakeoffItemsComponent));
    const row = rows.map((r) => r.componentInstance).find((c) => c.item?.code === code);
    expect(row).toBeDefined();
    row.item.descriptionLogic.value = newDescription;
    row.descriptionEditingComplete();
  }

  function checkWorkflowOutputs(scenarioId: string, emitted: TakeoffOkClickedPayload, costTypes: CostTypeDto[]): void {
    if (GENERATE_BASELINES) {
      exportTakeoffOutputToTestReportsFile(`${scenarioId}-takeoff-expected`, emitted);
      exportEstimateItemsOutputToTestReportsFile(`${scenarioId}-estimateitems-expected`, emitted, costTypes);
      return;
    }
    validateTakeoffOutput(emitted, scenarioId);
    validateEstimateItemsOutput(emitted, costTypes, scenarioId);
  }
});
