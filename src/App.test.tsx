import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { react, issues } from "./test/fixtures";

import App from "./App";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock("axios", () => ({
  default: { create: () => ({ get }) },
}));

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    get.mockImplementation((url: string) =>
      Promise.resolve({ data: url.endsWith("/issues") ? issues : react }),
    );
  });

  afterEach(cleanup);

  it("opens the dashboard on the home address", () => {
    window.history.pushState({}, "", "/");

    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Explore repositórios no Github" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Pesquisar" }),
    ).toBeInTheDocument();
  });

  it("opens the repository page on its own address", async () => {
    window.history.pushState({}, "", "/repository/facebook/react");

    render(<App />);

    expect(await screen.findByText("Issues abertas")).toBeInTheDocument();
    expect(
      await screen.findByText("Bug: something is broken"),
    ).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("repos/facebook/react");
    expect(get).toHaveBeenCalledWith("repos/facebook/react/issues");
  });

  it("searches a repository, opens its page and goes back to the list", async () => {
    window.history.pushState({}, "", "/");

    render(<App />);

    fireEvent.change(
      screen.getByPlaceholderText("Digite o nome do repositório"),
      { target: { value: "facebook/react" } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));
    fireEvent.click(
      await screen.findByRole("link", { name: /facebook\/react/ }),
    );

    expect(window.location.pathname).toBe("/repository/facebook/react");
    expect(await screen.findByText("Issues abertas")).toBeInTheDocument();
    expect(await screen.findByText("Docs: fix a typo")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: "Voltar" }));

    expect(window.location.pathname).toBe("/");
    expect(
      screen.getByRole("heading", { name: "Explore repositórios no Github" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /facebook\/react/ }),
    ).toHaveAttribute("href", "/repository/facebook/react");
  });
});
