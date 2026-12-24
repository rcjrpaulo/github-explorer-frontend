import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import App from "./App";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock("axios", () => ({
  default: { create: () => ({ get }) },
}));

const repository = {
  full_name: "facebook/react",
  description: "The library for web and native user interfaces.",
  stargazers_count: 230000,
  forks_count: 47000,
  open_issues_count: 800,
  owner: {
    login: "facebook",
    avatar_url: "https://avatars.githubusercontent.com/u/69631",
  },
};

const issue = {
  id: 1,
  title: "Bug: something is broken",
  html_url: "https://github.com/facebook/react/issues/1",
  user: { login: "octocat" },
};

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
    get.mockImplementation((url: string) =>
      Promise.resolve({ data: url.endsWith("/issues") ? [issue] : repository }),
    );
  });

  afterEach(cleanup);

  it("renders the dashboard with the stored repositories", () => {
    localStorage.setItem(
      "@GithubExplorer:repositories",
      JSON.stringify([repository]),
    );
    window.history.pushState({}, "", "/");

    render(<App />);

    expect(
      screen.getByText("Explore repositórios no Github"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /facebook\/react/ }),
    ).toHaveAttribute("href", "/repository/facebook/react");
  });

  it("searches a repository and adds it to the list", async () => {
    window.history.pushState({}, "", "/");

    render(<App />);

    fireEvent.change(
      screen.getByPlaceholderText("Digite o nome do repositório"),
      { target: { value: "facebook/react" } },
    );
    fireEvent.click(screen.getByText("Pesquisar"));

    expect(await screen.findByText("facebook/react")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("repos/facebook/react");
    expect(localStorage.getItem("@GithubExplorer:repositories")).toContain(
      "facebook/react",
    );
  });

  it("renders the repository page with its issues", async () => {
    window.history.pushState({}, "", "/repository/facebook/react");

    render(<App />);

    expect(await screen.findByText("facebook/react")).toBeInTheDocument();
    expect(
      await screen.findByText("Bug: something is broken"),
    ).toBeInTheDocument();
    expect(screen.getByText("Issues abertas")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("repos/facebook/react");
    expect(get).toHaveBeenCalledWith("repos/facebook/react/issues");
  });
});
