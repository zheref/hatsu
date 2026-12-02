import { test } from 'vitest';

test('the families[] agreement refuses a differing member by name and never passes a wiring fault', async () => {
  await import('./spec_family_agree_fixture.mts');
});
