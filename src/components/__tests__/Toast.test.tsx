import { describe, it, expect, vi } from 'vitest';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import { Toast } from '../Toast';

describe('Toast', () => {
  it('can go from no message to a message without crashing', () => {
    const el = document.createElement('div');
    const root = createRoot(el);
    const onClose = vi.fn();
    act(() => root.render(createElement(Toast, { message: null, onClose })));
    expect(() =>
      act(() => root.render(createElement(Toast, { message: { id: '1', message: 'Hi', type: 'info' }, onClose })))
    ).not.toThrow();
    expect(el.textContent).toContain('Hi');
    act(() => root.unmount());
  });

  it('can show, hide and show again', () => {
    const el = document.createElement('div');
    const root = createRoot(el);
    const onClose = vi.fn();
    const msg = (id: string) => ({ id, message: 'Hi ' + id, type: 'info' as const });
    act(() => root.render(createElement(Toast, { message: msg('1'), onClose })));
    expect(() => act(() => root.render(createElement(Toast, { message: null, onClose })))).not.toThrow();
    expect(() => act(() => root.render(createElement(Toast, { message: msg('2'), onClose })))).not.toThrow();
    expect(el.textContent).toContain('Hi 2');
    act(() => root.unmount());
  });

  it('closes itself after three seconds', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const root = createRoot(el);
    const onClose = vi.fn();
    act(() => root.render(createElement(Toast, { message: { id: '1', message: 'Hi', type: 'info' }, onClose })));
    act(() => { vi.advanceTimersByTime(3000); });
    expect(onClose).toHaveBeenCalledOnce();
    act(() => root.unmount());
    vi.useRealTimers();
  });
});
