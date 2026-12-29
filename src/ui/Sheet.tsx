import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/** A drawer that slides up from the bottom. Close with the button, the back area or Escape. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ComponentChildren }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      class="sheet"
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div class="sheet-body">
        <h2>{title}</h2>
        {children}
        <button class="btn quiet wide" onClick={() => ref.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
}
