import { MessageSquareText } from 'lucide-react'

/**
 * Empty state displayed in the main chat area when no conversation is selected.
 */
export function EmptyChat() {
  return (
    <main className="hidden flex-1 flex-col items-center justify-center bg-light-surface-container-lowest p-section text-center md:flex">
      <div className="mb-gutter-lg flex h-14 w-14 items-center justify-center rounded-lg border border-light-outline-variant/50 bg-light-surface-container-low text-light-primary shadow-sm">
        <MessageSquareText className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2 className="font-headline text-title-lg text-light-on-surface">
        Select a conversation
      </h2>
      <p className="mt-gutter-xs max-w-sm font-body text-body-md text-light-on-surface-variant">
        Choose a thread from the sidebar to read messages or send a reply.
      </p>
    </main>
  )
}
