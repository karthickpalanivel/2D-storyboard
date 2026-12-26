import { useEffect, useRef, useState } from 'react';
import { IndexeddbPersistence } from 'y-indexeddb';
import * as Y from 'yjs';
import type { CanvasElement, RemoteCursor, StoryboardFrame, SvgComponent } from '../types';

export type ConnectionState = 'connecting' | 'connected' | 'offline';

interface SyncCallbacks {
  onComponentAdded?: (component: SvgComponent) => void;
  onComponentDeleted?: (id: string) => void;
}

export function useSceneSync(sceneId: string | null, callbacks?: SyncCallbacks) {
  const docRef = useRef<Y.Doc | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const callbacksRef = useRef<SyncCallbacks | undefined>(callbacks);
  const lastCursorSentRef = useRef<number>(0);

  callbacksRef.current = callbacks;

  const [connectionState, setConnectionState] = useState<ConnectionState>('offline');
  const [frames, setFrames] = useState<StoryboardFrame[]>([]);
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<Record<string, RemoteCursor>>({});

  useEffect(() => {
    if (!sceneId) return;

    const doc = new Y.Doc();
    docRef.current = doc;

    const framesMap = doc.getMap<StoryboardFrame>('frames');
    const elementsMap = doc.getMap<CanvasElement>('elements');

    const syncState = () => {
      const fList = Array.from(framesMap.values()).sort(
        (a, b) => Number(a.shotNumber) - Number(b.shotNumber)
      );
      setFrames(fList);
      setElements(Array.from(elementsMap.values()));
    };

    framesMap.observe(syncState);
    elementsMap.observe(syncState);

    // Local-first IndexedDB cache for host-offline resilience
    const idb = new IndexeddbPersistence(`filmlet-scene-${sceneId}`, doc);
    idb.on('synced', () => {
      syncState();
    });

    let closed = false;
    let reconnectTimer: number | null = null;

    const connectWs = () => {
      if (closed) return;
      setConnectionState('connecting');
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/scene/${sceneId}`);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionState('connected');
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type: string;
            update?: number[];
            userId?: string;
            displayName?: string;
            cursorColor?: string;
            cursor?: { x: number; y: number; selectedId?: string | null };
            component?: SvgComponent;
            id?: string;
          };

          if ((msg.type === 'yjs:sync' || msg.type === 'yjs:update') && msg.update) {
            Y.applyUpdate(doc, new Uint8Array(msg.update), 'remote');
          } else if (msg.type === 'awareness' && msg.userId && msg.cursor) {
            setRemoteCursors((prev) => ({
              ...prev,
              [msg.userId!]: {
                userId: msg.userId!,
                displayName: msg.displayName ?? 'Teammate',
                cursorColor: msg.cursorColor ?? '#3b82f6',
                x: msg.cursor!.x,
                y: msg.cursor!.y,
                selectedId: msg.cursor!.selectedId ?? null,
              },
            }));
          } else if (msg.type === 'component:added' && msg.component) {
            callbacksRef.current?.onComponentAdded?.(msg.component);
          } else if (msg.type === 'component:deleted' && msg.id) {
            callbacksRef.current?.onComponentDeleted?.(msg.id);
          }
        } catch {
          // Ignore malformed message
        }
      };

      ws.onclose = () => {
        setConnectionState('offline');
        if (!closed) {
          reconnectTimer = window.setTimeout(connectWs, 2000);
        }
      };
    };

    const onDocUpdate = (update: Uint8Array, origin: unknown) => {
      if (origin === 'remote') return;
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'yjs:update', update: Array.from(update) }));
      }
    };

    doc.on('update', onDocUpdate);
    connectWs();

    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      doc.off('update', onDocUpdate);
      wsRef.current?.close();
      void idb.destroy();
      doc.destroy();
      setRemoteCursors({});
    };
  }, [sceneId]);

  const upsertFrame = (frame: StoryboardFrame) => {
    docRef.current?.getMap<StoryboardFrame>('frames').set(frame.id, frame);
  };

  const deleteFrame = (frameId: string) => {
    const doc = docRef.current;
    if (!doc) return;
    doc.transact(() => {
      doc.getMap<StoryboardFrame>('frames').delete(frameId);
      const els = doc.getMap<CanvasElement>('elements');
      for (const [elId, el] of els.entries()) {
        if (el.frameId === frameId) els.delete(elId);
      }
    });
  };

  const upsertElement = (element: CanvasElement) => {
    docRef.current?.getMap<CanvasElement>('elements').set(element.id, element);
  };

  const deleteElement = (elementId: string) => {
    docRef.current?.getMap<CanvasElement>('elements').delete(elementId);
  };

  const sendCursor = (x: number, y: number, selectedId?: string | null) => {
    const now = performance.now();
    if (now - lastCursorSentRef.current < 32) return;
    lastCursorSentRef.current = now;
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'awareness', cursor: { x, y, selectedId } }));
    }
  };

  return {
    connectionState,
    frames,
    elements,
    remoteCursors: Object.values(remoteCursors),
    upsertFrame,
    deleteFrame,
    upsertElement,
    deleteElement,
    sendCursor,
  };
}
