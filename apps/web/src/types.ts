export interface User {
  id: string;
  username: string;
  displayName: string;
  role: string;
  cursorColor: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  aspect_ratio: '16:9' | '2.39:1' | '9:16';
  owner_id: string;
  owner_name?: string;
  created_at?: string;
}

export interface Act {
  id: string;
  project_id: string;
  title: string;
  sort_order: number;
}

export interface Sequence {
  id: string;
  act_id: string;
  title: string;
  sort_order: number;
}

export interface Scene {
  id: string;
  sequence_id: string;
  title: string;
  sort_order: number;
}

export interface SvgComponent {
  id: string;
  name: string;
  category: 'Characters' | 'Expressions' | 'Vehicles' | 'Buildings' | 'Props' | 'Camera/FX' | 'Environments';
  svg_content: string;
  view_box: string;
  is_builtin: number;
}

export interface StoryboardFrame {
  id: string;
  shotNumber: string;
  shotSize: 'EWS' | 'WS' | 'MS' | 'MCU' | 'CU' | 'ECU';
  cameraMove: 'Static' | 'Pan Left' | 'Pan Right' | 'Tilt Up' | 'Dolly In' | 'Tracking';
  durationSec: number;
  notes: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CanvasElement {
  id: string;
  frameId: string;
  componentId: string;
  name: string;
  svgContent: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  flipX: boolean;
  opacity: number;
}

export interface RemoteCursor {
  userId: string;
  displayName: string;
  cursorColor: string;
  x: number;
  y: number;
  selectedId?: string | null;
}
