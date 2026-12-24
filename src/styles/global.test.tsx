import { afterEach, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { ServerStyleSheet } from "styled-components";

import GlobalStyle from "./global";

// Vite inlines small SVG files in the bundle as data URIs like this one,
// with quotes and parentheses inside.
const inlinedImage = vi.hoisted(
  () =>
    "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg'%3e%3cg clip-path='url(%23clip0)'/%3e%3c/svg%3e",
);

vi.mock("../assets/github.svg", () => ({ default: inlinedImage }));

afterEach(() => {
  document.head.innerHTML = "";
});

it("keeps the page background when the image is inlined in the bundle", () => {
  const sheet = new ServerStyleSheet();

  renderToString(sheet.collectStyles(<GlobalStyle />));
  document.head.innerHTML = sheet.getStyleTags();
  sheet.seal();

  const { backgroundColor, backgroundImage } = getComputedStyle(document.body);

  expect(backgroundColor).toBe("rgb(240, 240, 245)");
  expect(backgroundImage).toBe(`url("${inlinedImage}")`);
});
