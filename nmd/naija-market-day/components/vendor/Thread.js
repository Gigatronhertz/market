'use client';
import Inbox from './Inbox';

// The chat page keeps the chat list beside the conversation, so replying never leaves the dashboard.
export default function Thread({ id }) {
  return <Inbox selectedId={id} />;
}
