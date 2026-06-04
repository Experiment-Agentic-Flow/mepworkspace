export class BaseModalData {
  // Modal classes like modal-sm/lg
  modalClass: string;

  // Modal width if smaller than modal's max
  width: string;

  title: string;
  paragraphs: string[];

  okText: string;

  // optional payload that can be access on button click
  eventArgs: any;
}
