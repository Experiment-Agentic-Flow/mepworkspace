import { AssemblyMemberPicker } from './assembly-member-picker';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import {
  AssemblyDto,
  AssemblyMemberDto,
  AssemblyMemberItemDto,
  AssemblyMemberItemSpecification,
  AssemblyMemberType,
  BrowserListItem,
  BrowserSingleSelectData,
  ItemDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';

describe(AssemblyMemberPicker.name, () => {
  let subject: AssemblyMemberPicker;
  let assemblyDto: AssemblyDto;
  let entryPickItem: { takeoffItem: AddEstimateTakeoffItem; memberIndex: number; memberType: AssemblyMemberType };
  let entryPickList: { takeoffItem: AddEstimateTakeoffItem; memberIndex: number; memberType: AssemblyMemberType };
  let entryLookup1: { takeoffItem: AddEstimateTakeoffItem; memberIndex: number; memberType: AssemblyMemberType };
  let entryLookup2: { takeoffItem: AddEstimateTakeoffItem; memberIndex: number; memberType: AssemblyMemberType };

  const variable1 = new Variable('id1', 'twoChoices', 'ft', [
    { code: 11, name: 'one 1' } as VariableChoice,
    { code: 12, name: 'one 2' } as VariableChoice,
  ]);
  const variable2 = new Variable('id2', 'threeChoices', 'ft', [
    { code: 21, name: 'two 1' } as VariableChoice,
    { code: 22, name: 'two 2' } as VariableChoice,
    { code: 23, name: 'two 3' } as VariableChoice,
  ]);
  const itemDto1 = new ItemDto();
  const itemDto2 = new ItemDto();
  const itemDto3 = new ItemDto();
  const itemDto4 = new ItemDto();
  const itemDto5 = new ItemDto();
  const itemDto6 = new ItemDto();
  const costLibraryItems = [itemDto1, itemDto2, itemDto3, itemDto4, itemDto5];
  const costLibraryItemsWithDeleted = [itemDto1, itemDto2, itemDto3, itemDto4, itemDto5, itemDto6];
  const unitsWithCode: UnitWithCode[] = [];
  const takeoffItem = new AddEstimateTakeoffItem();

  beforeEach(() => {
    let member1 = new AssemblyMemberDto();
    let member2 = new AssemblyMemberDto();
    let member3 = new AssemblyMemberDto();
    let member4 = new AssemblyMemberDto();
    const spec10 = new AssemblyMemberItemSpecification(variable1.name, variable1.choices[0].code);
    const spec20 = new AssemblyMemberItemSpecification(variable2.name, variable2.choices[0].code);
    const spec11 = new AssemblyMemberItemSpecification(variable1.name, variable1.choices[1].code);
    const spec21 = new AssemblyMemberItemSpecification(variable2.name, variable2.choices[1].code);

    assemblyDto = new AssemblyDto();

    itemDto1.id = 'itemId1';
    itemDto1.code = '0001';
    itemDto2.id = 'itemId2';
    itemDto2.code = '0002';
    itemDto3.id = 'itemId3';
    itemDto3.code = '0003';
    itemDto4.id = 'itemId4';
    itemDto4.code = '0004';
    itemDto5.id = 'itemId5';
    itemDto5.code = '0005';
    itemDto6.id = 'itemId6';
    itemDto6.code = '0006';

    assemblyDto.variables = [variable1, variable2];

    member1.memberType = AssemblyMemberType.Item;
    member1.items = [new AssemblyMemberItemDto()];
    member1.items[0].itemId = itemDto1.id;

    member2.memberType = AssemblyMemberType.PickItem;
    member2.items = [new AssemblyMemberItemDto()];
    member2.items[0].itemId = itemDto2.id;

    member3.memberType = AssemblyMemberType.PickList;
    member3.items = [new AssemblyMemberItemDto(), new AssemblyMemberItemDto()];
    member3.items[0].itemId = itemDto1.id;
    member3.items[1].itemId = itemDto2.id;

    member4.memberType = AssemblyMemberType.Lookup;
    member4.items = [new AssemblyMemberItemDto(), new AssemblyMemberItemDto(), new AssemblyMemberItemDto()];

    member4.items[0].itemId = itemDto3.id;
    member4.items[0].specifications = [spec10, spec20];

    member4.items[1].itemId = itemDto4.id;
    member4.items[1].specifications = [spec11, spec21];

    member4.items[2].itemId = itemDto5.id;
    member4.items[2].specifications = [spec10, spec21];

    member4.lookupVariables = [variable1.name, variable2.name];

    assemblyDto.members = [member1, member2, member3, member4];

    const bli = BrowserListItem.createFromAssemblyDto(assemblyDto, '');

    takeoffItem.loadFromBrowserListItem(bli);
    entryPickItem = { takeoffItem: takeoffItem, memberIndex: 1, memberType: AssemblyMemberType.PickItem };
    entryPickList = { takeoffItem: takeoffItem, memberIndex: 2, memberType: AssemblyMemberType.PickList };
    entryLookup1 = { takeoffItem: takeoffItem, memberIndex: 0, memberType: AssemblyMemberType.Lookup };
    entryLookup2 = { takeoffItem: takeoffItem, memberIndex: 1, memberType: AssemblyMemberType.Lookup };

    const translate: (key: string, params?: Record<string, unknown>, lang?: string) => string = (key, params, lang) => {
      return 'addFromCostLibraryBrowser.' + key;
    };

    subject = new AssemblyMemberPicker(
      [entryLookup1, entryLookup2, entryPickItem, entryPickList],
      translate,
      unitsWithCode,
      costLibraryItems,
      costLibraryItemsWithDeleted,
      ''
    );
  });

  describe('constructor', () => {
    it('component creation', () => {
      expect(subject).toBeDefined();
      expect(subject.pickAssemblyMembers.length).toBe(4);
      expect(subject.units.length).toBe(unitsWithCode.length);
      expect(subject.allCostLibraryItems.length).toBe(costLibraryItems.length);
    });
  });

  describe('setupPickBrowserSingleSelectData', () => {
    it('should invoke for the PickItem at index 2', () => {
      let testData = new BrowserSingleSelectData();
      testData.backButtonLabel = 'addFromCostLibraryBrowser.backButton';
      testData.cancelButtonLabel = 'addFromCostLibraryBrowser.skipButton';
      testData.confirmButtonLabel = 'addFromCostLibraryBrowser.pickButton';

      testData.showCloseButton = true;
      testData.showCancelButton = true;
      testData.showBackButton = true;

      testData.singleSelectStatusMessage = '';
      testData.dialogTitle = 'addFromCostLibraryBrowser.assemblyResolvingDialogTitle';
      testData.dialogMidTitle = 'addFromCostLibraryBrowser.pickDialogMidTitle';
      testData.dialogSubTitle = 'addFromCostLibraryBrowser.pickItemDialogSubTitle';

      subject.pickAssemblyMemberIndex = 2;
      subject.setupPickBrowserSingleSelectData(
        takeoffItem,
        subject.pickAssemblyMemberIndex,
        AssemblyMemberType.PickItem
      );

      expect(subject.pickBrowserSingleSelectData).toEqual(expect.objectContaining(testData));
      expect(subject.pickBrowserSingleSelectData.costLibraryItems.length).toEqual(costLibraryItems.length);
    });

    it('should invoke for the PickList at index 3', () => {
      let testData = new BrowserSingleSelectData();
      testData.backButtonLabel = 'addFromCostLibraryBrowser.backButton';
      testData.cancelButtonLabel = 'addFromCostLibraryBrowser.skipButton';
      testData.confirmButtonLabel = 'addFromCostLibraryBrowser.pickButton';

      testData.showCloseButton = true;
      testData.showCancelButton = true;
      testData.showBackButton = true;

      testData.noBrowseForWbsItems = true;

      testData.singleSelectStatusMessage = '';
      testData.dialogTitle = 'addFromCostLibraryBrowser.assemblyResolvingDialogTitle';
      testData.dialogMidTitle = 'addFromCostLibraryBrowser.pickDialogMidTitle';
      testData.dialogSubTitle = 'addFromCostLibraryBrowser.pickListDialogSubTitle';

      subject.pickAssemblyMemberIndex = 3;
      subject.setupPickBrowserSingleSelectData(
        takeoffItem,
        subject.pickAssemblyMemberIndex,
        AssemblyMemberType.PickList
      );

      expect(subject.pickBrowserSingleSelectData).toEqual(expect.objectContaining(testData));
      expect(subject.pickBrowserSingleSelectData.costLibraryItems.length).toEqual(assemblyDto.members[3].items.length);
      expect(subject.pickBrowserSingleSelectData.costLibraryItems[0].id).toEqual(
        assemblyDto.members[3].items[0].itemId
      );
      expect(subject.pickBrowserSingleSelectData.costLibraryItems[1].id).toEqual(
        assemblyDto.members[3].items[1].itemId
      );
    });

    it('should invoke for the PickList at index 3 but use a deleted item', () => {
      assemblyDto.members[3].items[0].itemId = itemDto6.id;
      subject.pickAssemblyMemberIndex = 3;
      subject.setupPickBrowserSingleSelectData(
        takeoffItem,
        subject.pickAssemblyMemberIndex,
        AssemblyMemberType.PickList
      );

      expect(subject.pickBrowserSingleSelectData.costLibraryItems.length).toEqual(assemblyDto.members[3].items.length);
      expect(subject.pickBrowserSingleSelectData.costLibraryItems[0].id).toEqual(itemDto6.id);
      expect(subject.pickBrowserSingleSelectData.costLibraryItems[1].id).toEqual(
        assemblyDto.members[3].items[1].itemId
      );
    });

    it('should invoke for the PickList when it is empty and set an error message', () => {
      assemblyDto.members[3].items = [];
      subject.pickAssemblyMemberIndex = 3;
      subject.setupPickBrowserSingleSelectData(
        takeoffItem,
        subject.pickAssemblyMemberIndex,
        AssemblyMemberType.PickList
      );

      expect(subject.pickBrowserSingleSelectData.singleSelectStatusMessage).toBe(
        'addFromCostLibraryBrowser.pickListIsEmpty'
      );
    });

    it('should invoke for the PickList when there is a bad id', () => {
      assemblyDto.members[3].items[0].itemId = 'not an id';
      subject.pickAssemblyMemberIndex = 3;
      subject.setupPickBrowserSingleSelectData(
        takeoffItem,
        subject.pickAssemblyMemberIndex,
        AssemblyMemberType.PickList
      );

      expect(subject.pickBrowserSingleSelectData.costLibraryItems.length).toEqual(
        assemblyDto.members[3].items.length - 1
      );
    });

    it('should invoke for the first spec var at index 0', () => {
      let testData = new BrowserSingleSelectData();
      testData.backButtonLabel = 'addFromCostLibraryBrowser.backButton';
      testData.cancelButtonLabel = 'addFromCostLibraryBrowser.skipButton';
      testData.confirmButtonLabel = 'addFromCostLibraryBrowser.chooseButton';

      testData.showCloseButton = true;
      testData.showCancelButton = true;
      testData.showBackButton = false;

      testData.noBrowseForWbsItems = true;
      testData.noSearchBar = true;

      testData.singleSelectStatusMessage = '';
      testData.dialogTitle = 'addFromCostLibraryBrowser.assemblyResolvingDialogTitle';
      testData.dialogMidTitle = 'addFromCostLibraryBrowser.chooseSpecVarDialogMidTitle';
      testData.dialogSubTitle = 'addFromCostLibraryBrowser.chooseSpecVarDialogSubTitle';

      subject.pickAssemblyMemberIndex = 0;
      subject.setupPickBrowserSingleSelectData(takeoffItem, subject.pickAssemblyMemberIndex, AssemblyMemberType.Lookup);

      expect(subject.pickBrowserSingleSelectData).toEqual(expect.objectContaining(testData));
      expect(subject.pickBrowserSingleSelectData.costLibraryItems.length).toEqual(variable1.choices.length);
    });

    it('should invoke for the second spec var at index 1', () => {
      let testData = new BrowserSingleSelectData();
      testData.backButtonLabel = 'addFromCostLibraryBrowser.backButton';
      testData.cancelButtonLabel = 'addFromCostLibraryBrowser.skipButton';
      testData.confirmButtonLabel = 'addFromCostLibraryBrowser.chooseButton';

      testData.showCloseButton = true;
      testData.showCancelButton = true;
      testData.showBackButton = true;

      testData.noBrowseForWbsItems = true;
      testData.noSearchBar = true;

      testData.singleSelectStatusMessage = '';
      testData.dialogTitle = 'addFromCostLibraryBrowser.assemblyResolvingDialogTitle';
      testData.dialogMidTitle = 'addFromCostLibraryBrowser.chooseSpecVarDialogMidTitle';
      testData.dialogSubTitle = 'addFromCostLibraryBrowser.chooseSpecVarDialogSubTitle';

      subject.pickAssemblyMemberIndex = 1;
      subject.setupPickBrowserSingleSelectData(takeoffItem, subject.pickAssemblyMemberIndex, AssemblyMemberType.Lookup);

      expect(subject.pickBrowserSingleSelectData).toEqual(expect.objectContaining(testData));
      expect(subject.pickBrowserSingleSelectData.costLibraryItems.length).toEqual(variable2.choices.length);
    });
  });

  describe('setupAssemblySummaryBrowserSingleSelectData', () => {
    it('should simulate picking and moving around the data, then move past the end to display the summary page', () => {
      let testData = new BrowserSingleSelectData();
      testData.backButtonLabel = 'addFromCostLibraryBrowser.backButton';
      testData.confirmButtonLabel = 'addFromCostLibraryBrowser.finishButton';

      testData.showCloseButton = true;
      testData.showCancelButton = false;
      testData.showBackButton = true;

      testData.noBrowseForWbsItems = true;
      testData.noSearchBar = true;
      testData.noSelect = true;

      testData.singleSelectStatusMessage = '';
      testData.dialogTitle = 'addFromCostLibraryBrowser.assemblyResolvedDialogTitle';
      testData.dialogMidTitle = 'addFromCostLibraryBrowser.allResolvedDialogMidTitle';
      testData.dialogSubTitle = 'addFromCostLibraryBrowser.allResolvedDialogSubTitle';

      subject.pickAssemblyMemberIndex = 0;
      subject.moveToPreviousMember();
      expect(subject.pickAssemblyMemberIndex).toEqual(0);

      subject.pickAssemblyMemberIndex = 1;
      subject.moveToPreviousMember();
      expect(subject.pickAssemblyMemberIndex).toEqual(0);

      subject.pickAssemblyMemberIndex = 2;
      subject.moveToPreviousMember();
      expect(subject.pickAssemblyMemberIndex).toEqual(1);

      subject.skipCurrentMember(); // skip does not actually move, it just marks the member as skipped
      subject.moveToNextAssemblyPickMember();
      expect(subject.pickAssemblyMemberIndex).toEqual(2);

      subject.skipCurrentMember();
      subject.moveToNextAssemblyPickMember();
      expect(subject.pickAssemblyMemberIndex).toEqual(3);

      subject.pickAssemblyMemberIndex = 2;
      subject.pickCurrentMember(itemDto2.id);

      subject.pickAssemblyMemberIndex = 3;
      subject.pickCurrentMember(itemDto3.id);

      subject.pickAssemblyMemberIndex = subject.pickAssemblyMembers.length - 1;
      subject.moveToNextAssemblyPickMember();

      expect(subject.pickBrowserSingleSelectData).toEqual(expect.objectContaining(testData));
      expect(subject.pickBrowserSingleSelectData.costLibraryItems.length).toEqual(2);
      expect(subject.pickBrowserSingleSelectData.costLibraryItems[0].id).toEqual(itemDto2.id);
      expect(subject.pickBrowserSingleSelectData.costLibraryItems[1].id).toEqual(itemDto3.id);
    });
  });

  describe('currentMemberIsSummary', () => {
    it('should return true', () => {
      subject.pickAssemblyMemberIndex = subject.pickAssemblyMembers.length;
      expect(subject.currentMemberIsSummary()).toBe(true);
    });

    it('should return false', () => {
      subject.pickAssemblyMemberIndex = subject.pickAssemblyMembers.length - 1;
      expect(subject.currentMemberIsSummary()).toBe(false);
    });
  });

  describe('pickCurrentMember', () => {
    it('should pickCurrentMember 2', () => {
      subject.pickAssemblyMemberIndex = 2;
      const currentPick = subject.pickAssemblyMembers[subject.pickAssemblyMemberIndex];
      currentPick.takeoffItem.assemblyMembersResolved[currentPick.memberIndex] = undefined;
      subject.pickCurrentMember(itemDto2.id);
      expect(currentPick.takeoffItem.assemblyMembersResolved[currentPick.memberIndex].id).toEqual(itemDto2.id);
    });

    it('should pickCurrentMember 2 but with a bad id', () => {
      subject.pickAssemblyMemberIndex = 2;

      const currentPick = subject.pickAssemblyMembers[subject.pickAssemblyMemberIndex];
      currentPick.takeoffItem.assemblyMembersResolved[currentPick.memberIndex] = undefined;
      subject.pickCurrentMember('no such id');
      expect(currentPick.takeoffItem.assemblyMembersResolved[currentPick.memberIndex]).toBeUndefined();
    });

    it('should pickCurrentMember 0, variable 1 choice 0', () => {
      const choiceCode = variable1.choices[0].code;
      subject.pickAssemblyMemberIndex = 0;
      const currentPick = subject.pickAssemblyMembers[subject.pickAssemblyMemberIndex];
      currentPick.takeoffItem.assemblySpecVariablesResolved[currentPick.memberIndex] = undefined;
      subject.pickCurrentMember(choiceCode.toString());
      expect(currentPick.takeoffItem.assemblySpecVariablesResolved[currentPick.memberIndex]).toEqual(choiceCode);
    });

    it('should pickCurrentMember 0, variable 1, undefined choice', () => {
      subject.pickAssemblyMemberIndex = 0;
      const currentPick = subject.pickAssemblyMembers[subject.pickAssemblyMemberIndex];
      currentPick.takeoffItem.assemblySpecVariablesResolved[currentPick.memberIndex] = undefined;
      subject.pickCurrentMember(undefined);
      expect(currentPick.takeoffItem.assemblySpecVariablesResolved[currentPick.memberIndex]).toEqual(undefined);
    });
  });

  describe('resolveLookupMembers', () => {
    it('should not have anything resolved since there are no specvariables picked', () => {
      takeoffItem.getAssemblyMembers().forEach((member, index) => {
        takeoffItem.assemblyMembersResolved[index] = undefined;
      });

      AssemblyMemberPicker.resolveLookupMembers(takeoffItem, costLibraryItems);
      expect(takeoffItem.assemblyMembersResolved.find((dto) => dto != undefined)).toBe(undefined);
    });

    it('should choose the first entry for the two specvars and resolve the Lookup item down to the correct ItemDto (which is itemDto3)', () => {
      let indexOfLookup = -1;
      takeoffItem.getAssemblyMembers().forEach((entry, index) => {
        if (entry.memberType === AssemblyMemberType.Lookup) {
          indexOfLookup = index;
        }

        takeoffItem.assemblyMembersResolved[index] = undefined;
      });

      takeoffItem.getAssemblySpecVariables().forEach((entry, index) => {
        takeoffItem.assemblySpecVariablesResolved[index] = undefined;
      });

      const choiceCode1 = variable1.choices[0].code;
      subject.pickAssemblyMemberIndex = 0;
      let currentPick = subject.pickAssemblyMembers[subject.pickAssemblyMemberIndex];
      subject.pickCurrentMember(choiceCode1.toString());

      const choiceCode2 = variable2.choices[0].code;
      subject.pickAssemblyMemberIndex = 1;
      currentPick = subject.pickAssemblyMembers[subject.pickAssemblyMemberIndex];
      subject.pickCurrentMember(choiceCode2.toString());
      AssemblyMemberPicker.resolveLookupMembers(takeoffItem, costLibraryItems);
      expect(takeoffItem.assemblyMembersResolved[indexOfLookup]).toBeDefined();
      expect(takeoffItem.assemblyMembersResolved[indexOfLookup].id).toBe(itemDto3.id);
    });

    it('should choose the first entry for the two specvars but fail to resolve because of a missing variable', () => {
      let indexOfLookup = -1;
      takeoffItem.getAssemblyMembers().forEach((entry, index) => {
        if (entry.memberType === AssemblyMemberType.Lookup) {
          indexOfLookup = index;
        }

        takeoffItem.assemblyMembersResolved[index] = undefined;
      });

      takeoffItem.getAssemblySpecVariables().forEach((entry, index) => {
        takeoffItem.assemblySpecVariablesResolved[index] = undefined;
      });

      const choiceCode1 = variable1.choices[0].code;
      subject.pickAssemblyMemberIndex = 0;
      let currentPick = subject.pickAssemblyMembers[subject.pickAssemblyMemberIndex];
      subject.pickCurrentMember(choiceCode1.toString());

      const choiceCode2 = variable2.choices[0].code;
      subject.pickAssemblyMemberIndex = 1;
      currentPick = subject.pickAssemblyMembers[subject.pickAssemblyMemberIndex];
      subject.pickCurrentMember(choiceCode2.toString());

      // do some evil
      takeoffItem.getAssemblySpecVariables = () => {
        return [];
      };

      AssemblyMemberPicker.resolveLookupMembers(takeoffItem, costLibraryItems);
      expect(takeoffItem.assemblyMembersResolved[indexOfLookup]).toBeUndefined();
    });
  });
});
