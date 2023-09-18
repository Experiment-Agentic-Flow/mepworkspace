import { HvacStandardsFacade, ShopDcsService } from '@hcworkspace/shared/hvac/standards/data-access';
import { ShopStandard } from '@hcworkspace/shared/hvac/standards/model';
import { Subject, BehaviorSubject, Observable, of } from 'rxjs';
import { map, mergeMap, take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

export class ImportDialogHandler {
  standardsDataSource: ShopStandard[];
  shopId: string;
  selectedProjectId: string;

  readonly unsubscribe$ = new Subject();

  constructor(
    protected shopDcsService: ShopDcsService,
    readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService,
    readonly isDialogVisible$: BehaviorSubject<boolean>,
  ) {

    // take the standards from facade
    this.hvacStandardsFacade.selectedShopId$
      .pipe(take(1), mergeMap((shopID) => {

        this.shopId = shopID;
        return this.shopDcsService.getAllShopStandards(shopID);
      }))
      .subscribe((standards) => {
        this.standardsDataSource = standards;
      });

    this.hvacStandardsFacade.selectedProjectId$.subscribe((projectId) => {
      this.selectedProjectId = projectId;

    })
  }

  // shop standards should be get dynamically
  createImportDialog(shopStandards: ShopStandard[]): any {

    return {
      action: 'import',
      title: this.translocoService.translate('hvacStandards.standards.importDialog.title'),
      cancel: this.translocoService.translate('cancelButton'),
      submit: this.translocoService.translate('importButton'),
      // should be enable only if are selected standards
      submitButtonIsEnabled: false,
      primaryCallback: this.importDialogCallback.bind(this),
      secondaryCallback: this.dialogHide.bind(this),
      inputField: {
        nameLabel: this.translocoService.translate('hvacStandards.standards.importDialog.name'),
        tipLabel: this.translocoService.translate('hvacStandards.standards.importDialog.tipLabel'),
        tipText: this.translocoService.translate('hvacStandards.standards.importDialog.tipText'),
        dropDonwPlaceholder: this.translocoService.translate('hvacStandards.standards.importDialog.dropDonwPlaceholder'),
        list$: of(shopStandards.sort(
          (shopS1, shopS2) => {
            if (shopS1.name < shopS2.name) {
              return -1;
            }
            return 1;
          }))
      }
    };
  }

  importDialogCallback(data: any, shopStandardIdsToImport: string[]): void {

    let shopStandardsToImport: ShopStandard[] = [];
    if (shopStandardIdsToImport && shopStandardIdsToImport.length > 0) {
      shopStandardIdsToImport.forEach(shopStandardId => {
        let currentShopStandard = this.standardsDataSource.find(shop => shop.id === shopStandardId)
        if (currentShopStandard) {
          shopStandardsToImport.push(currentShopStandard);
        }
      })

      this.hvacStandardsFacade.importStandards(this.shopId, this.selectedProjectId, shopStandardsToImport);
    }

    this.dialogHide(data);
  }

  dialogHide(data: any): void {
    data.inputField.input = null; // Early return from isSubmitButtonEnabled
    this.isDialogVisible$.next(false);
  }

  // // TODO: Remove if this is not needed anymore
  // // Check why is not working anymore 
  // getShopStandards(): Observable<ShopStandard[]> {
  //   return this.hvacStandardsFacade.selectedShopId$.pipe(mergeMap((shopID) => {
  //     this.shopId = shopID;
  //     return this.shopDcsService.getAllShopStandards(shopID).pipe(map((shopStandards => shopStandards.sort(
  //       (shopS1, shopS2) => {
  //         if (shopS1.name < shopS2.name) {
  //           return -1;
  //         }
  //         return 1;
  //       }
  //     ))))
  //   }));
  // }

}
