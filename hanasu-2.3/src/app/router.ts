import { useEffect, useState } from 'react';
import type { ItemKind } from '../domain/types';

export type Route =
  | { name: 'home' }
  | { name: 'units' }
  | { name: 'unit'; id: string }
  | { name: 'kana'; script: 'hiragana' | 'katakana' }
  | { name: 'library'; kind: ItemKind }
  | { name: 'item'; id: string }
  | { name: 'lesson'; id: string }
  | { name: 'review' }
  | { name: 'speak' }
  | { name: 'write' }
  | { name: 'dialogue'; id: string }
  | { name: 'dojo' }
  | { name: 'log' }
  | { name: 'grammar' }
  | { name: 'read' }
  | { name: 'passage'; id: string }
  | { name: 'test' }
  | { name: 'exam'; id: string }
  | { name: 'settings' }
  | { name: 'pricing' }
  | { name: 'build' }
  | { name: 'guide' }
  | { name: 'notfound' };

const KINDS: readonly ItemKind[] = ['phrase', 'vocab', 'kanji', 'kana'];

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, '');
  if (path === '') return { name: 'home' };
  const [head, ...rest] = path.split('/');
  const arg = rest.length > 0 ? decodeURIComponent(rest.join('/')) : '';
  switch (head) {
    case 'units':
      return { name: 'units' };
    case 'unit':
      return arg ? { name: 'unit', id: arg } : { name: 'notfound' };
    case 'kana':
      return {
        name: 'kana',
        script: arg === 'katakana' ? 'katakana' : 'hiragana',
      };
    case 'library': {
      const kind = KINDS.find((k) => k === arg);
      return kind ? { name: 'library', kind } : { name: 'notfound' };
    }
    case 'item':
      return arg ? { name: 'item', id: arg } : { name: 'notfound' };
    case 'lesson':
      return arg ? { name: 'lesson', id: arg } : { name: 'notfound' };
    case 'review':
      return { name: 'review' };
    case 'speak':
      return { name: 'speak' };
    case 'write':
      return { name: 'write' };
    case 'dialogue':
      return arg ? { name: 'dialogue', id: arg } : { name: 'notfound' };
    case 'dojo':
      return { name: 'dojo' };
    case 'log':
      return { name: 'log' };
    case 'grammar':
      return { name: 'grammar' };
    case 'read':
      return { name: 'read' };
    case 'passage':
      return arg ? { name: 'passage', id: arg } : { name: 'notfound' };
    case 'test':
      return { name: 'test' };
    case 'exam':
      return arg ? { name: 'exam', id: arg } : { name: 'notfound' };
    case 'settings':
      return { name: 'settings' };
    case 'pricing':
      return { name: 'pricing' };
    case 'build':
      return { name: 'build' };
    case 'guide':
      return { name: 'guide' };
    default:
      return { name: 'notfound' };
  }
}

export function href(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'units':
      return '#/units';
    case 'unit':
      return `#/unit/${encodeURIComponent(route.id)}`;
    case 'kana':
      return `#/kana/${route.script}`;
    case 'library':
      return `#/library/${route.kind}`;
    case 'item':
      return `#/item/${encodeURIComponent(route.id)}`;
    case 'lesson':
      return `#/lesson/${encodeURIComponent(route.id)}`;
    case 'review':
      return '#/review';
    case 'speak':
      return '#/speak';
    case 'write':
      return '#/write';
    case 'dialogue':
      return `#/dialogue/${encodeURIComponent(route.id)}`;
    case 'dojo':
      return '#/dojo';
    case 'log':
      return '#/log';
    case 'grammar':
      return '#/grammar';
    case 'read':
      return '#/read';
    case 'passage':
      return `#/passage/${encodeURIComponent(route.id)}`;
    case 'test':
      return '#/test';
    case 'exam':
      return `#/exam/${encodeURIComponent(route.id)}`;
    case 'settings':
      return '#/settings';
    case 'pricing':
      return '#/pricing';
    case 'build':
      return '#/build';
    case 'guide':
      return '#/guide';
    case 'notfound':
      return '#/';
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
