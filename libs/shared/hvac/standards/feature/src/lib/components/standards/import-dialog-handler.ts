import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreateStandardRequest, ShopStandard, UiStandard } from '@hcworkspace/shared/hvac/standards/model';
import { Subject, BehaviorSubject, of } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';

export class ImportDialogHandler {
  shopId: string;
  selectedProjectId: string;
  projectStandars: UiStandard[];
  standardsDataSource: ShopStandard[];

  readonly unsubscribe$ = new Subject();

  constructor(
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    readonly isDialogVisible$: BehaviorSubject<boolean>
  ) {
    // take the standards from facade
    this.hvacStandardsFacade.selectedShopId$.subscribe((shopID) => {
      this.shopId = shopID;
    });

    this.hvacStandardsFacade.selectedProjectId$.subscribe((projectId) => {
      this.selectedProjectId = projectId;
    });

    this.hvacStandardsFacade.standards$.subscribe((projectStandards) => {
      this.projectStandars = projectStandards;
    });
  }

  createImportDialog(shopStandards: ShopStandard[]): any {
    shopStandards.sort((a, b) => a.name.localeCompare(b.name));
    this.standardsDataSource = shopStandards;
    return {
      action: 'import',
      title: this.translocoService.translate('hvacStandards.standards.importDialog.title'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('importButton'),
      submitButtonIsEnabled: false,
      primaryCallback: this.importDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      inputField: {
        nameLabel: this.translocoService.translate('hvacStandards.standards.importDialog.name'),
        tipLabel: this.translocoService.translate('hvacStandards.standards.importDialog.tipLabel'),
        tipText: this.translocoService.translate('hvacStandards.standards.importDialog.tipText'),
        dropDonwPlaceholder: this.translocoService.translate(
          'hvacStandards.standards.importDialog.dropDonwPlaceholder'
        ),
        shopStandardslist$: of(shopStandards),
      },
    };
  }

  importDialogCallback(data: any, shopStandardsToImport: string[]): void {
    if (shopStandardsToImport && shopStandardsToImport.length > 0) {
      let standardRequests = this.createShopStandardsRequests(shopStandardsToImport);
      this.hvacStandardsFacade.importShopStandards(this.shopId, this.selectedProjectId, standardRequests);
    }
    this.dialogHide(data);
  }

  private createShopStandardsRequests(shopStandardsIdsToImport: string[]): CreateStandardRequest[] {
    let standardsRequests: CreateStandardRequest[] = [];

    // Create the correct name if are duplicates project standards
    shopStandardsIdsToImport.forEach((shopStandardIdToImport) => {
      let shopStandardToImport = this.standardsDataSource.find((shopS) => shopStandardIdToImport === shopS.id);
      if (shopStandardToImport) {
        let shopStandardName = shopStandardToImport.name;
        let index = 1;
        if (this.projectStandars.find((projectStandard) => projectStandard.name === shopStandardToImport.name)) {
          while (
            this.projectStandars.find(
              (projectStandard) => projectStandard.name === `${shopStandardToImport.name} ${index}`
            )
          ) {
            index++;
          }
          shopStandardName += ' ' + index.toString();
        }

        let standardRequest: CreateStandardRequest = {
          shopId: this.shopId,
          name: shopStandardName,
          projectId: this.selectedProjectId,
          standardId: shopStandardToImport.id,
        };
        standardsRequests.push(standardRequest);
      }
    });
    return standardsRequests;
  }

  dialogHide(data: any): void {
    data.inputField.input = null; // Early return from isSubmitButtonEnabled
    this.isDialogVisible$.next(false);
  }
}
