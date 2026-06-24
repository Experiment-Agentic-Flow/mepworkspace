import { InfoModal } from "@hcworkspace/admin-assist-portal/shared/feature";
import { Observable } from "rxjs";

export abstract class SharedApi {
  abstract onSubmit$: Observable<void>;
  abstract onCancel$: Observable<void>;
  abstract infoModal$: Observable<InfoModal | undefined>;

  abstract onSubmit(): void;
  abstract onCancel(): void;
  abstract resetModal(): void;
  abstract showModal(infoModal: InfoModal): void;
}