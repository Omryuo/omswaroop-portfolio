"use client";

import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";

/** Rows in the prerendered HTML, so crawlers and no-JS visitors still get content. */
const PRERENDERED_ROWS = 20;

/**
 * Window-scrolled list that keeps only the rows near the viewport in the DOM.
 * Rows stay in normal flow (padding stands in for the missing ones) and may have any height.
 */
export function VirtualList<T>({
  items,
  getKey,
  renderItem,
  estimateSize,
  gap = 16,
  overscan = 4,
}: {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  estimateSize: number;
  gap?: number;
  overscan?: number;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const [scrollMargin, setScrollMargin] = useState(0);

  // Distance from the top of the page to the list; content above it can change height.
  useLayoutEffect(() => {
    const measure = () => {
      let top = 0;
      // offsetTop ignores transforms, so entrance animations don't skew the result.
      for (let el: HTMLElement | null = listRef.current; el; el = el.offsetParent as HTMLElement | null) {
        top += el.offsetTop;
      }
      setScrollMargin(top);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    return () => observer.disconnect();
  }, []);

  const virtualizer = useWindowVirtualizer({
    count: items.length,
    estimateSize: () => estimateSize,
    getItemKey: useCallback((i: number) => getKey(items[i]), [items, getKey]),
    gap,
    overscan,
    scrollMargin,
  });

  const rows = virtualizer.getVirtualItems();
  const first = rows[0];
  const last = rows[rows.length - 1];
  // No rows until the window has been measured: matches the server's markup.
  const indexes = first ? rows.map((r) => r.index) : items.slice(0, PRERENDERED_ROWS).map((_, i) => i);

  return (
    <ol
      ref={listRef}
      className="flex flex-col [overflow-anchor:none]"
      style={{
        gap,
        paddingTop: first ? first.start - scrollMargin : 0,
        paddingBottom: last ? virtualizer.getTotalSize() - (last.end - scrollMargin) : 0,
      }}
    >
      {indexes.map((i) => (
        <li
          key={getKey(items[i])}
          ref={virtualizer.measureElement}
          data-index={i}
          aria-setsize={items.length}
          aria-posinset={i + 1}
        >
          {renderItem(items[i])}
        </li>
      ))}
    </ol>
  );
}
