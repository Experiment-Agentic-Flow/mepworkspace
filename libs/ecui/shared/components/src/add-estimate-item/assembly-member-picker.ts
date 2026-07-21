import {
  AssemblyMemberType,
  BrowserSingleSelectData,
  Item,
  ItemDto,
} from '@hcworkspace/ecui/shared/cost-library/data-access';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { FormatParse } from '@hcworkspace/ecui/utils-common';

export class AssemblyMemberPicker {
  // The main browser looks at this value for the data to drive the popup minibrowser if it is visible.
  // Since the minibrowser can stay up for many "operations" when the user is doing multiple assembly picks, we
  // create a new pickBrowserSingleSelectData to cause the mini browser to re-display the data as instructed by
  // pickBrowserSingleSelectData properties - that is to say we don't/ recreate the minibrowser, we just open it and
  // then keep telling it what to display based on the buttons the user click (like Pick Item, Back, Finish, etc).
  // This minibrowser tells the main browser which buttons are clicked.
  public pickBrowserSingleSelectData = new BrowserSingleSelectData();

  public pickAssemblyMemberIndex = 0; // so we can step forward and back

  constructor(
    public pickAssemblyMembers: {
      takeoffItem: AddEstimateTakeoffItem;
      memberIndex: number;
      memberType: AssemblyMemberType;
    }[],
    public translate: (key: string, params?: Record<string, unknown>, lang?: string) => string,
    public units: UnitWithCode[],
    public allCostLibraryItems: ItemDto[],
    public allCostLibraryItemsWithDeleted: ItemDto[],
    public selectedCostLibraryId: string
  ) {
    if (this.pickAssemblyMembers.length) {
      const firstPick = this.pickAssemblyMembers[0];
      this.setupPickBrowserSingleSelectData(firstPick.takeoffItem, firstPick.memberIndex, firstPick.memberType);
    }
  }

  // this takes the spec choices and looks up the right item to resolve each relevant lookup member
  static resolveLookupMembers(takeoffItem: AddEstimateTakeoffItem, allCostLibraryItems: ItemDto[]) {
    if (takeoffItem.isAssembly) {
      const members = takeoffItem.getAssemblyMembers();
      const specVariables = takeoffItem.getAssemblySpecVariables();
      members.forEach((member, index) => {
        if (member.memberType === AssemblyMemberType.Lookup) {
          // clear any previous resolution first - the user can go Back and change a choice to a
          // combination that matches no lookup row, and in that case no item may stay resolved
          // (MEPTW-5430 AC14).  Without this, the previously matched item would survive.
          takeoffItem.assemblyMembersResolved[index] = undefined;

          for (const item of member.items ?? []) {
            // a row without specifications can never be matched to the chosen variables; skip it
            // instead of letting the zero-length comparison below terminate the scan early
            if (!item.specifications?.length) {
              continue;
            }

            const specsMatch = item.specifications.filter((spec) => {
              const variable = specVariables.find((av) => av.name === spec.variableName);
              if (variable) {
                const variableIndex = specVariables.indexOf(variable);
                const choiceCode = takeoffItem.assemblySpecVariablesResolved[variableIndex];

                return choiceCode != undefined && spec.choiceCode === choiceCode;
              }
              return undefined;
            });

            if (specsMatch.length === item.specifications.length) {
              takeoffItem.assemblyMembersResolved[index] = allCostLibraryItems.find(
                (itemDto) => itemDto.id === item.itemId
              );
              break;
            }
          }
        }
      });
    }
  }

  // This will create a BrowserSingleSelectData set up for the pick in question
  public setupPickBrowserSingleSelectData(
    takeoffItem: AddEstimateTakeoffItem,
    memberIndex: number,
    memberType: AssemblyMemberType
  ): void {
    const browserSingleSelectData = new BrowserSingleSelectData();

    // show a Cancel Assembly button
    browserSingleSelectData.showCloseButton = true;

    // show a Skip button
    browserSingleSelectData.showCancelButton = true;

    // show a back button as long as we are not on the first page
    browserSingleSelectData.showBackButton = this.pickAssemblyMemberIndex > 0;

    browserSingleSelectData.cancelButtonLabel = this.translate('skipButton');
    browserSingleSelectData.backButtonLabel = this.translate('backButton');

    browserSingleSelectData.singleSelectStatusMessage = '';

    if (memberType === AssemblyMemberType.Lookup) {
      const specVariables = takeoffItem.getAssemblySpecVariables();
      const variable = specVariables[memberIndex];
      const pickCostLibraryItems: (Item | ItemDto)[] = [];
      const memberCount = specVariables.length;
      const messageArgs = {
        memberIndex: memberIndex + 1,
        memberCount: memberCount,
        memberDescription: variable.name,
        assemblyDescription: takeoffItem.description,
      };

      variable.choices.forEach((choice) => {
        const choiceId = choice.code.toString();
        let itemDto = new ItemDto();
        itemDto.id = choiceId;
        // we are loading a variable choice into an itemDto - we have a code and name, so that fits the UI nicely, but we need to convert the number to text
        itemDto.code = FormatParse.getFormattedNumberText(choice.code, 'V8:Z+');
        itemDto.description = choice.name;
        pickCostLibraryItems.push(itemDto);
      });

      const choiceCode = takeoffItem.assemblySpecVariablesResolved[memberIndex];
      if (choiceCode != undefined) {
        browserSingleSelectData.initializeToItemId = choiceCode.toString();
      }

      browserSingleSelectData.costLibraryItems = pickCostLibraryItems;

      browserSingleSelectData.noBrowseForWbsItems = true;
      browserSingleSelectData.noSearchBar = true;

      browserSingleSelectData.confirmButtonLabel = this.translate('chooseButton');

      browserSingleSelectData.dialogTitle = this.translate('assemblyResolvingDialogTitle', messageArgs);
      browserSingleSelectData.dialogTitleArg = this.translate('assemblyResolvingDialogTitleArg', messageArgs);
      browserSingleSelectData.dialogMidTitle = this.translate('chooseSpecVarDialogMidTitle', messageArgs);
      browserSingleSelectData.dialogMidTitleArg = this.translate('chooseSpecVarDialogMidTitleArg', messageArgs);
      browserSingleSelectData.dialogSubTitle = this.translate('chooseSpecVarDialogSubTitle', messageArgs);
      browserSingleSelectData.dialogSubTitleArg = this.translate('chooseSpecVarDialogSubTitleArg', messageArgs);
    } else {
      const members = takeoffItem.getAssemblyMembers();
      const member = members[memberIndex];
      const memberUnit = this.units.find((unit) => unit.code === member.unit);
      const messageArgs = {
        memberIndex: memberIndex + 1,
        memberDescription: member.description,
        assemblyDescription: takeoffItem.description,
      };

      browserSingleSelectData.confirmButtonLabel = this.translate('pickButton');

      browserSingleSelectData.dialogTitle = this.translate('assemblyResolvingDialogTitle', messageArgs);
      browserSingleSelectData.dialogTitleArg = this.translate('assemblyResolvingDialogTitleArg', messageArgs);
      browserSingleSelectData.dialogMidTitle = this.translate('pickDialogMidTitle', messageArgs);
      browserSingleSelectData.dialogMidTitleArg = this.translate('pickDialogMidTitleArg', messageArgs);

      browserSingleSelectData.unitTypeName = memberUnit?.unitTypeDisplayName ?? '';
      browserSingleSelectData.costLibraryId = this.selectedCostLibraryId;
      browserSingleSelectData.initializeToItemId = takeoffItem.assemblyMembersResolved[memberIndex]?.id;

      if (memberType === AssemblyMemberType.PickItem) {
        browserSingleSelectData.dialogSubTitle = this.translate('pickItemDialogSubTitle', messageArgs);
        browserSingleSelectData.dialogSubTitleArg = '';
        browserSingleSelectData.costLibraryItems = this.allCostLibraryItems;
      } else if (memberType === AssemblyMemberType.PickList) {
        const pickCostLibraryItems: (Item | ItemDto)[] = [];

        browserSingleSelectData.searchPlaceholder = this.translate('searchBarPlaceholderPickList');
        (member.items ?? []).forEach((item) => {
          let found = this.allCostLibraryItems.find((costLibraryItem) => item.itemId === costLibraryItem.id);

          if (!found) {
            found = this.allCostLibraryItemsWithDeleted.find((costLibraryItem) => item.itemId === costLibraryItem.id);
          }

          if (found) {
            pickCostLibraryItems.push(found);
          }
        });

        if (pickCostLibraryItems.length === 0) {
          browserSingleSelectData.singleSelectStatusMessage = this.translate('pickListIsEmpty');
        } else {
          browserSingleSelectData.costLibraryItems = pickCostLibraryItems;
        }

        browserSingleSelectData.noBrowseForWbsItems = true;
        browserSingleSelectData.dialogSubTitle = this.translate('pickListDialogSubTitle', messageArgs);
        browserSingleSelectData.dialogSubTitleArg = '';
      }
    }

    // assign new value
    this.pickBrowserSingleSelectData = browserSingleSelectData;
  }

  // This will create a BrowserSingleSelectData set up to show what the assembly looks like after all picks are done
  public setupAssemblySummaryBrowserSingleSelectData(takeoffItem: AddEstimateTakeoffItem): void {
    const browserSingleSelectData = new BrowserSingleSelectData();

    // show a Cancel Assembly button
    browserSingleSelectData.showCloseButton = true;

    // do not show a Skip button
    browserSingleSelectData.showCancelButton = false;

    // The user can go back from the summary if they don't like what they see
    browserSingleSelectData.showBackButton = true;

    browserSingleSelectData.confirmButtonLabel = this.translate('finishButton');
    browserSingleSelectData.backButtonLabel = this.translate('backButton');

    browserSingleSelectData.singleSelectStatusMessage = '';

    browserSingleSelectData.noBrowseForWbsItems = true;
    browserSingleSelectData.noSearchBar = true;
    browserSingleSelectData.noSelect = true;

    const messageArgs = { assemblyDescription: takeoffItem.description };

    browserSingleSelectData.dialogTitle = this.translate('assemblyResolvedDialogTitle', messageArgs);
    browserSingleSelectData.dialogTitleArg = this.translate('assemblyResolvedDialogTitleArg', messageArgs);
    browserSingleSelectData.dialogMidTitle = this.translate('allResolvedDialogMidTitle', messageArgs);
    browserSingleSelectData.dialogSubTitle = this.translate('allResolvedDialogSubTitle', messageArgs);

    browserSingleSelectData.costLibraryItems = takeoffItem.assemblyMembersResolved.filter((member) => !!member?.id);

    // assign new value
    this.pickBrowserSingleSelectData = browserSingleSelectData;
  }

  // this moves to the next member and if there is no next member we return false so the
  // caller can move to the next assembly if multiple assemblies are being added
  public moveToNextAssemblyPickMember(): boolean {
    //selectedCostLibraryId: string) {
    let moved = false;

    this.pickAssemblyMemberIndex++;
    if (this.pickAssemblyMemberIndex < this.pickAssemblyMembers.length) {
      const nextToPick = this.pickAssemblyMembers[this.pickAssemblyMemberIndex];
      this.setupPickBrowserSingleSelectData(nextToPick.takeoffItem, nextToPick.memberIndex, nextToPick.memberType);
      moved = true;
    } else if (this.pickAssemblyMemberIndex === this.pickAssemblyMembers.length) {
      const takeoffItem = this.pickAssemblyMembers[0].takeoffItem;
      if (takeoffItem.assemblyHasLookupMembers) {
        AssemblyMemberPicker.resolveLookupMembers(takeoffItem, this.allCostLibraryItems);
      }

      this.setupAssemblySummaryBrowserSingleSelectData(takeoffItem);
      moved = true;
    }

    return moved;
  }

  currentMemberIsSummary(): boolean {
    return this.pickAssemblyMemberIndex === this.pickAssemblyMembers.length;
  }

  pickCurrentMember(takeoffItemPickedId: string): void {
    const currentPick = this.pickAssemblyMembers[this.pickAssemblyMemberIndex];

    if (currentPick.memberType !== AssemblyMemberType.Lookup) {
      let itemDto = this.allCostLibraryItems.find((item) => item.id === takeoffItemPickedId);

      if (!itemDto) {
        itemDto = this.allCostLibraryItemsWithDeleted.find((item) => item.id === takeoffItemPickedId);
      }

      if (itemDto) {
        currentPick.takeoffItem.assemblyMembersResolved[currentPick.memberIndex] = itemDto;
      }
    } else {
      // this is a rare case where parseFloat is correct, the id was generated from a number that we did a toString() on, so not localized
      const choiceCode = takeoffItemPickedId ? parseFloat(takeoffItemPickedId) : undefined;
      currentPick.takeoffItem.assemblySpecVariablesResolved[currentPick.memberIndex] = choiceCode;
    }
  }

  skipCurrentMember(): void {
    const currentPick = this.pickAssemblyMembers[this.pickAssemblyMemberIndex];

    if (currentPick.memberType !== AssemblyMemberType.Lookup) {
      currentPick.takeoffItem.assemblyMembersResolved[currentPick.memberIndex] = undefined;
    } else {
      currentPick.takeoffItem.assemblySpecVariablesResolved[currentPick.memberIndex] = undefined;
    }
  }

  moveToPreviousMember(): void {
    if (this.pickAssemblyMemberIndex) {
      this.pickAssemblyMemberIndex--;
      const nextToPick = this.pickAssemblyMembers[this.pickAssemblyMemberIndex];
      this.setupPickBrowserSingleSelectData(nextToPick.takeoffItem, nextToPick.memberIndex, nextToPick.memberType);
    }
  }
}
