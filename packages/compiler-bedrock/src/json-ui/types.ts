export type JsonUiAnchor =
  | 'top_left'
  | 'top_middle'
  | 'top_right'
  | 'left_middle'
  | 'center'
  | 'right_middle'
  | 'bottom_left'
  | 'bottom_middle'
  | 'bottom_right';

export interface JsonUiBinding {
  readonly binding_name: string;
}

export interface JsonUiControl {
  readonly type: string;
  readonly anchor_from?: JsonUiAnchor;
  readonly anchor_to?: JsonUiAnchor;
  readonly offset?: readonly [number, number];
  readonly padding?: NormalizedSpacing;
  readonly visible?: string | boolean;
  readonly text?: string;
  readonly texture?: string;
  readonly orientation?: 'horizontal' | 'vertical';
  readonly default?: JsonUiButtonState;
  readonly hover?: JsonUiButtonState;
  readonly pressed?: JsonUiButtonState;
  readonly bindings?: readonly JsonUiBinding[];
  readonly controls?: readonly JsonUiControlEntry[];
}

export type NormalizedSpacing = readonly [number, number, number, number];

export interface JsonUiButtonState {
  readonly state: string;
}

export interface JsonUiControlEntry {
  readonly name: string;
  readonly control: JsonUiControl;
}

export interface JsonUiDocument {
  readonly namespace: string;
  readonly controls: readonly JsonUiControlEntry[];
}
