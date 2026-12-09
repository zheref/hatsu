import { test } from 'vitest';
import { runInventoryFixture } from './ruling_record_fixture.mts';

// The inventory exercises 92 cases with real Git subprocesses. A loaded macOS
// checkout took 56 seconds even though every assertion passed.
test('allocates from visible HR holders and refuses ambiguous reads and competing claims', runInventoryFixture, 120_000);
