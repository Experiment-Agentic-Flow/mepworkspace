import { HvacStandardsFacade, ShopDcsService } from '@hcworkspace/shared/hvac/standards/data-access';
import { ShopStandard, UiStandard, UpdatePressureClassRequest, UpdateStandardRequest } from '@hcworkspace/shared/hvac/standards/model';
import { Subject, BehaviorSubject, Observable, of } from 'rxjs';
import { mergeMap, take, takeUntil } from 'rxjs/operators';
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

  createImportDialog(shopStandards:ShopStandard[]): any {
    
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
        label: this.translocoService.translate('hvacStandards.standards.importDialog.name'),
        tip: this.translocoService.translate('hvacStandards.standards.importDialog.tip'),
        maxLength: 128,
        list$: of(shopStandards),
        // check if are some errors 
      }
    };
  }



  importDialogCallback(data: any, templateValues: string[]): void {
    //importOperation()
    // here we should add shop standards for a project 
    // call clone 
    let shopStandards: ShopStandard[] = [];
    templateValues.forEach(templateValue => {
      let currentShopStandard = this.standardsDataSource.find(shop => shop.id === templateValue)
      shopStandards.push(currentShopStandard);
    })

    this.shopDcsService.importStandards(this.shopId, this.selectedProjectId, shopStandards).subscribe((standards) => {

      this.dialogHide(data);

    })

  }

  dialogHide(data: any): void {
    data.inputField.input = null; // Early return from isSubmitButtonEnabled
    this.isDialogVisible$.next(false);
  }

  getShopStandards(): Observable<ShopStandard[]> {
    return this.hvacStandardsFacade.selectedShopId$.pipe( mergeMap((shopID) => {
alert('here')
      this.shopId = shopID;
      return this.shopDcsService.getAllShopStandards(shopID);
    }));
  }

}
