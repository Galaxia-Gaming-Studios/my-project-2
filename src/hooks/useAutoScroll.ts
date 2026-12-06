import { useCallback, useEffect, useRef, useState } from 'react';

export function useAutoScroll<T extends HTMLElement>(dependency: unknown) {
  const containerRef = useRef<T | null>(null);
  const [isUserScrolledUp, setIsUserScrolledUp] = useState(false);
  const autoScrollLockedRef = useRef(true);

  const checkNearBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return true;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    return distance <= 96;
  }, []);

  const handleScroll = useCallback(() => {
    const nearBottom = checkNearBottom();
    autoScrollLockedRef.current = nearBottom;
    setIsUserScrolledUp(!nearBottom);
  }, [checkNearBottom]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = containerRef.current;
    if (!el) return;
    autoScrollLockedRef.current = true;
    setIsUserScrolledUp(false);
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !autoScrollLockedRef.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'auto' });
  }, [dependency]);

  return {
    containerRef,
    isUserScrolledUp,
    handleScroll,
    scrollToBottom,
  };
}
