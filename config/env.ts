/**
 * Target environments for the Toolshop demo app.
 *  - prod: the normal public app
 *  - bugs: the official "with bugs" copy. Note: it runs an OLDER Toolshop version (different fields/routes),
 *          so most specs fail on version differences, not just planted bugs. Prefer INJECT_BUG for demos.
 *  - local: a self-hosted copy started with Docker (see docker/)
 *
 * Pick one with TARGET=prod|bugs|local, or override with WEB_URL / API_URL.
 */
const targets = {
  prod: {
    web: 'https://practicesoftwaretesting.com',
    api: 'https://api.practicesoftwaretesting.com',
  },
  bugs: {
    web: 'https://with-bugs.practicesoftwaretesting.com',
    api: 'https://api-with-bugs.practicesoftwaretesting.com',
  },
  local: {
    web: 'http://localhost:4200',
    api: 'http://localhost:8091',
  },
} as const;

export type Target = keyof typeof targets;

const target = (process.env.TARGET ?? 'prod') as Target;
if (!(target in targets)) {
  throw new Error(`Unknown TARGET "${target}". Use one of: ${Object.keys(targets).join(', ')}`);
}

export const env = {
  target,
  /** Simulate defects via network interception (see web/faults.ts). Powers the Lab's "Inject a bug" toggle. */
  injectBug: process.env.INJECT_BUG === 'true',
  webUrl: process.env.WEB_URL ?? targets[target].web,
  apiUrl: process.env.API_URL ?? targets[target].api,
};
