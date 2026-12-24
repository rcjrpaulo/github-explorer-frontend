import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";

import api from "../../services/api";
import { react, issues } from "../../test/fixtures";

import Repository from ".";

vi.mock("../../services/api", () => ({ default: { get: vi.fn() } }));

const get = vi.mocked(api.get);

function renderRepository(): void {
  render(
    <MemoryRouter initialEntries={["/repository/facebook/react"]}>
      <Routes>
        <Route path="/repository/*" element={<Repository />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Repository", () => {
  beforeEach(() => {
    get.mockReset();
    get.mockImplementation((url) =>
      Promise.resolve({ data: url.endsWith("/issues") ? issues : react }),
    );
  });

  afterEach(cleanup);

  it("loads the repository named in the address and its issues", async () => {
    renderRepository();

    expect(await screen.findByText("facebook/react")).toBeInTheDocument();
    expect(get).toHaveBeenCalledTimes(2);
    expect(get).toHaveBeenCalledWith("repos/facebook/react");
    expect(get).toHaveBeenCalledWith("repos/facebook/react/issues");
  });

  it("shows the repository description, avatar and numbers", async () => {
    renderRepository();

    expect(await screen.findByText(react.description)).toBeInTheDocument();
    expect(screen.getByAltText("facebook")).toHaveAttribute(
      "src",
      react.owner.avatar_url,
    );
    expect(screen.getByText("Stars").parentElement).toHaveTextContent(
      "230000Stars",
    );
    expect(screen.getByText("Forks").parentElement).toHaveTextContent(
      "47000Forks",
    );
    expect(screen.getByText("Issues abertas").parentElement).toHaveTextContent(
      "800Issues abertas",
    );
  });

  it("lists every issue with its author and a link to GitHub", async () => {
    renderRepository();

    const first = await screen.findByRole("link", {
      name: /Bug: something is broken/,
    });
    const second = screen.getByRole("link", { name: /Docs: fix a typo/ });

    expect(first).toHaveAttribute("href", issues[0].html_url);
    expect(first).toHaveTextContent("octocat");
    expect(second).toHaveAttribute("href", issues[1].html_url);
    expect(second).toHaveTextContent("hubot");
  });

  it("shows only the header with the back link while it is loading", () => {
    get.mockReturnValue(new Promise(() => {}));

    renderRepository();

    expect(screen.getByAltText("Github Explorer")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.queryByText("Stars")).not.toBeInTheDocument();
  });

  it("shows no issue when the repository has none", async () => {
    get.mockImplementation((url) =>
      Promise.resolve({ data: url.endsWith("/issues") ? [] : react }),
    );

    renderRepository();

    expect(await screen.findByText("facebook/react")).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
