import { expect, it } from "vitest";

import api from "./api";

it("talks to the public GitHub API", () => {
  expect(api.defaults.baseURL).toBe("https://api.github.com");
});
