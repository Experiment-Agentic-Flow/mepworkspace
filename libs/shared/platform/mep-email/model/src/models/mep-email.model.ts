export class MepEmailModel {
  toAddress: string;
  toName: string;

  fromAddress: string;
  fromName: string;

  subject: string;
  htmlBody: string;

  attachments?: Attachment[];
}

export class Attachment {
  fileName: string;
  fileData: string;
}
