import { Injectable } from '@angular/core';
import { DialogService } from '@ngneat/dialog';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { BehaviorSubject } from 'rxjs';
import { CustomDialogComponent } from '../components/custom-dialog/custom-dialog.component';

@Injectable({
  providedIn: 'root',
})
export class ConfirmationDialog {

  afterClosed$ = new BehaviorSubject(undefined);

  constructor(
    private translocoService: TranslocoService,
    private dialog: DialogService) {}

  deleteConfirmation() {
    const currentLanguage = this.translocoService.getActiveLang().substring(0,2);
    let dialogHeight = "120px";
    let dialogWidth = "307px";

    if (currentLanguage === "fr"){
      dialogHeight = "145px"; 
    }

    const result = this.customDialog(
      'permanentlyDeleteItem',
      null,
      'yesDelete',
      'cancelButton',     
      dialogHeight,
      dialogWidth
    );
    return result;
  }

  quitEditConfirmation() {
    const currentLanguage = this.translocoService.getActiveLang().substring(0,2);
    let dialogHeight = "141px";
    let dialogWidth = "307px";

    if (currentLanguage === "fr"){
      dialogHeight = "141px";
      dialogWidth = "358px"; 
    }
    
    if (currentLanguage === "de"){
      dialogHeight = "162px"; 
      dialogWidth = "348px"
    }

    const result = this.customDialog(
      'quitEdit',
      'warningQuit',
      'yesQuit',
      'keepEditing',
      dialogHeight,
      dialogWidth
    );
    return result;
  }

  quitCreateConfirmation() {
    const currentLanguage = this.translocoService.getActiveLang().substring(0,2);
    let dialogHeight = "141px";
    let dialogWidth = "307px";

    if (currentLanguage === "fr"){
      dialogWidth = "331px"; 
    }
    
    if (currentLanguage === "de"){
      dialogHeight = "162px"; 
      dialogWidth = "348px"
    }
    
    const result = this.customDialog(
      'quitCreate',
      'warningQuit',
      'yesQuit',
      'keepCreating',
      dialogHeight,
      dialogWidth
    );
    return result;
  }

  private customDialog(
    title: string,
    message: string,
    primaryButtonText: string,
    secondaryButtonText: string,
    dialogHeight: string,
    dialogWidth: string
  ): any {
    const dialogRef = this.dialog.open(CustomDialogComponent, {      
      enableClose: false,
      width:dialogWidth,
      height: dialogHeight,
      minHeight: dialogHeight,
      data: {
        title: this.translocoService.translate(title),
        message: this.translocoService.translate(message),
        primaryButtonText:this.translocoService.translate(primaryButtonText),
        secondaryButtonText:this.translocoService.translate(secondaryButtonText),
      }
    });

    return dialogRef;
  }
}
