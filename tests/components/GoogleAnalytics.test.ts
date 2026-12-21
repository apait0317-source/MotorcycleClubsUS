import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createContext, runInContext } from 'node:vm';
import { createRequire } from 'node:module';
import { googleConsentDefaults, googleAnalyticsInitialization } from '@/lib/consent';
import type { ReactElement } from 'react';

const previous = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-TEST123456';
// Load the real component after setting the build-time public configuration.
const GoogleAnalytics = createRequire(import.meta.url)('../../components/GoogleAnalytics').default;
if (previous === undefined) delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
else process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = previous;

function runInitialization(initial: unknown[] = []) {
  const node = GoogleAnalytics() as ReactElement<{ children: ReactElement<{ children?: string }>[] }>;
  const inline = node.props.children.find(child => typeof child.props.children === 'string');
  assert.ok(inline?.props.children);
  const global = { dataLayer: initial } as { dataLayer: unknown[]; window?: unknown };
  global.window = global;
  runInContext(inline.props.children, createContext(global));
  const commands = global.dataLayer.map(command => Array.from(command as ArrayLike<unknown>));
  return { global, commands: JSON.parse(JSON.stringify(commands)) as unknown[][] };
}

test('worldwide denied consent defaults precede any Analytics configuration command', () => {
  const { commands } = runInitialization();
  const consentIndex = commands.findIndex(command => command[0] === 'consent' && command[1] === 'default');
  const configIndex = commands.findIndex(command => command[0] === 'config');
  assert.ok(consentIndex >= 0, 'No default consent command was emitted');
  assert.ok(configIndex > consentIndex, 'Measurement was configured before consent defaults');
  const state = commands[consentIndex][2] as Record<string, unknown>;
  for (const key of ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage']) assert.equal(state[key], 'denied');
  assert.equal(Object.hasOwn(state, 'region'), false, 'Worldwide defaults must not leave countries outside a regional rule');
  assert.equal(state.wait_for_update, 500);
});

test('initialization preserves CMP commands without fabricating a consent grant', () => {
  const previous = [['consent', 'update', { analytics_storage: 'denied' }]];
  const { global, commands } = runInitialization(previous);
  assert.equal(global.dataLayer, previous);
  assert.deepEqual(commands[0], ['consent', 'update', { analytics_storage: 'denied' }]);
  assert.equal(commands.filter(command => command[0] === 'consent' && command[1] === 'update').length, 1);
  assert.deepEqual(commands.at(-1), ['config', 'G-TEST123456']);
});

test('consent initialization is scheduled before loading the measurement library', () => {
  const node = GoogleAnalytics() as ReactElement<{ children: ReactElement<{ children?: string; src?: string }>[] }>;
  const scripts = node.props.children;
  const initialization = scripts.findIndex(script => typeof script.props.children === 'string');
  const library = scripts.findIndex(script => typeof script.props.src === 'string');
  assert.ok(initialization >= 0 && library > initialization);
});

test('early defaults work without Analytics and a later config preserves the CMP choice', () => {
  const global = { dataLayer: [] as unknown[], window: undefined as unknown };
  global.window = global;
  const context = createContext(global);
  runInContext(googleConsentDefaults(), context);
  assert.equal(global.dataLayer.length, 1);
  runInContext("window.gtag('consent', 'update', { analytics_storage: 'granted' })", context);
  runInContext(googleAnalyticsInitialization('G-TEST123456'), context);
  const commands = global.dataLayer.map(command => Array.from(command as ArrayLike<string>));
  assert.deepEqual(commands.map(command => command.slice(0, 2).join(' ')).slice(0, 2), ['consent default', 'consent update']);
  assert.equal(commands.filter(command => command[0] === 'consent').length, 2);
  assert.equal(commands.at(-1)?.[0], 'config');
});

test('an advertising-only grant and withdrawal never grant analytics or reinitialize consent', () => {
  const queue: unknown[][] = [];
  const context = createContext({ window: { dataLayer: queue } });
  runInContext(googleConsentDefaults(), context);
  for (const choice of ['granted', 'denied']) {
    const update = { ad_storage: choice, ad_user_data: choice, ad_personalization: choice };
    queue.push(['consent', 'update', update]);
    runInContext(googleAnalyticsInitialization('G-TEST123456'), context);
    const consent = queue.filter(command => command[0] === 'consent');
    const effective = Object.assign({}, ...consent.map(command => command[2]));
    assert.equal(effective.analytics_storage, 'denied');
    assert.equal(effective.ad_user_data, choice);
    assert.equal(consent.filter(command => command[1] === 'default').length, 1);
    assert.equal(consent.length, choice === 'granted' ? 2 : 3);
  }
});
