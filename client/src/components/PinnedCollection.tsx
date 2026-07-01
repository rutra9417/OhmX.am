import { useMemo, useState, type ReactNode } from 'react';
import { GripVertical } from './Icons';

type RenderMeta = {
  isPinned: boolean;
  dragHandle: ReactNode | null;
  isDragging: boolean;
};

type PinnedCollectionProps<T> = {
  items: T[];
  pinnedIds: string[];
  getId: (item: T) => string;
  onReorder: (orderedIds: string[]) => void;
  renderItem: (item: T, meta: RenderMeta) => ReactNode;
  listClassName: string;
  pinnedTitle: string;
  allTitle: string;
};

const reorderIds = (ids: string[], fromId: string, toId: string) => {
  const next = ids.filter((id) => id !== fromId);
  const targetIndex = next.indexOf(toId);
  if (targetIndex === -1) return ids;
  next.splice(targetIndex, 0, fromId);
  return next;
};

export function PinnedCollection<T>({ items, pinnedIds, getId, onReorder, renderItem, listClassName, pinnedTitle, allTitle }: PinnedCollectionProps<T>) {
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const pinnedItems = useMemo(() => pinnedIds.map((id) => items.find((item) => getId(item) === id)).filter(Boolean) as T[], [getId, items, pinnedIds]);
  const pinnedSet = useMemo(() => new Set(pinnedIds), [pinnedIds]);
  const unpinnedItems = useMemo(() => items.filter((item) => !pinnedSet.has(getId(item))), [getId, items, pinnedSet]);

  const commitReorder = (fromId: string, toId: string) => {
    if (!fromId || !toId || fromId === toId) return;
    onReorder(reorderIds(pinnedIds, fromId, toId));
  };

  const buildHandle = (id: string) => (
    <button
      type="button"
      className="pin-drag-handle"
      draggable
      onClick={(event) => event.preventDefault()}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', id);
        setDraggingId(id);
      }}
      onDragEnd={() => setDraggingId(null)}
      onPointerDown={() => setDraggingId(id)}
      onPointerUp={() => setDraggingId(null)}
      onPointerCancel={() => setDraggingId(null)}
      aria-label="Изменить порядок закрепления"
      title="Изменить порядок"
    >
      <GripVertical className="h-4 w-4" />
    </button>
  );

  const renderPinnedRow = (item: T) => {
    const id = getId(item);
    return (
      <div
        key={`pinned-${id}`}
        data-pin-id={id}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const fromId = event.dataTransfer.getData('text/plain') || draggingId;
          if (fromId) commitReorder(fromId, id);
          setDraggingId(null);
        }}
        onPointerEnter={(event) => {
          if (!draggingId || draggingId === id) return;
          if (event.pointerType === 'mouse' && event.buttons !== 1) return;
          commitReorder(draggingId, id);
        }}
      >
        {renderItem(item, { isPinned: true, dragHandle: buildHandle(id), isDragging: draggingId === id })}
      </div>
    );
  };

  if (!pinnedItems.length) {
    return <div className={listClassName}>{items.map((item) => renderItem(item, { isPinned: false, dragHandle: null, isDragging: false }))}</div>;
  }

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <div className="pinned-section-title">{pinnedTitle}</div>
        <div className={listClassName}>{pinnedItems.map(renderPinnedRow)}</div>
      </section>
      <section className="space-y-3">
        <div className="pinned-section-title muted">{allTitle}</div>
        <div className={listClassName}>{unpinnedItems.map((item) => renderItem(item, { isPinned: false, dragHandle: null, isDragging: false }))}</div>
      </section>
    </div>
  );
}
