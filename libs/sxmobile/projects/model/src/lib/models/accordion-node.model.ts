export interface AccordionNode {
  title: string;
  route?: string;
  expanded?: boolean;
  topLevel?: boolean;
  borderBottom?: boolean;
  img?: string;
  children?: AccordionNode[];
}
