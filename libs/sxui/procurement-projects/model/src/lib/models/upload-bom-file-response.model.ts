import { BomMetaData } from "./bom-metadata-model";

export interface UploadBomFileResponse {
    fileUrn: string;
    metadata: BomMetaData;
    sharedUploadUrl: string;
    metadataHeaderKey: string;
  }

  