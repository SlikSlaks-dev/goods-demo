import type { RefObject } from 'react';

export const getContainerFromRef = (ref: RefObject<HTMLElement | null>) =>
  ref.current ? () => ref.current ?? document.body : undefined;
