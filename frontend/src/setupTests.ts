/// <reference types="vitest" />

import { expect } from 'vitest';

// Extend Vitest's expect with custom matchers
expect.extend({
  toBeInTheDocument(received: Element | null) {
    const pass = received !== null;
    if (pass) {
      return {
        message: () => 'expected element not to be in the document',
        pass: true,
      };
    } else {
      return {
        message: () => 'expected element to be in the document',
        pass: false,
      };
    }
  },
});