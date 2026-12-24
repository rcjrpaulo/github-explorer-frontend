import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import api from "../../services/api";
import { react, vite } from "../../test/fixtures";

import Dashboard from ".";

vi.mock("../../services/api", () => ({ default: { get: vi.fn() } }));

const get = vi.mocked(api.get);
const storageKey = "@GithubExplorer:repositories";

function renderDashboard(): void {
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );
}

function search(name: string): void {
  fireEvent.change(
    screen.getByPlaceholderText("Digite o nome do repositório"),
    {
      target: { value: name },
    },
  );
  fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));
}

function storedNames(): string[] {
  return JSON.parse(localStorage.getItem(storageKey) as string).map(
    (repository: { full_name: string }) => repository.full_name,
  );
}

describe("Dashboard", () => {
  beforeEach(() => {
    localStorage.clear();
    get.mockReset();
  });

  afterEach(cleanup);

  it("starts with an empty list when nothing was searched before", () => {
    renderDashboard();

    expect(
      screen.getByRole("heading", { name: "Explore repositórios no Github" }),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(storedNames()).toEqual([]);
  });

  it("lists the repositories saved in the browser", () => {
    localStorage.setItem(storageKey, JSON.stringify([react, vite]));

    renderDashboard();

    const links = screen.getAllByRole("link");

    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "/repository/facebook/react");
    expect(links[0]).toHaveTextContent("facebook/react");
    expect(links[0]).toHaveTextContent(react.description);
    expect(screen.getByAltText("facebook")).toHaveAttribute(
      "src",
      react.owner.avatar_url,
    );
    expect(links[1]).toHaveAttribute("href", "/repository/vitejs/vite");
    expect(links[1]).toHaveTextContent(vite.description);
  });

  it("asks for the repository name when the search is empty", () => {
    renderDashboard();

    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));

    expect(
      screen.getByText("Digite o autor/nome do repositório"),
    ).toBeInTheDocument();
    expect(get).not.toHaveBeenCalled();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("adds the searched repository to the end of the list and saves it", async () => {
    localStorage.setItem(storageKey, JSON.stringify([react]));
    get.mockResolvedValue({ data: vite });

    renderDashboard();
    search("vitejs/vite");

    expect(await screen.findByText("vitejs/vite")).toBeInTheDocument();
    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith("repos/vitejs/vite");

    const links = screen.getAllByRole("link");

    expect(links).toHaveLength(2);
    expect(links[0]).toHaveTextContent("facebook/react");
    expect(links[1]).toHaveAttribute("href", "/repository/vitejs/vite");
    // A lista é gravada num efeito, que pode rodar depois de o item aparecer na tela.
    await vi.waitFor(() =>
      expect(storedNames()).toEqual(["facebook/react", "vitejs/vite"]),
    );
    expect(
      screen.getByPlaceholderText("Digite o nome do repositório"),
    ).toHaveValue("");
  });

  it("shows an error and keeps the list when the repository is not found", async () => {
    localStorage.setItem(storageKey, JSON.stringify([react]));
    get.mockRejectedValue(new Error("Request failed with status code 404"));

    renderDashboard();
    search("does/not-exist");

    expect(
      await screen.findByText("erro na busca por esse repositório"),
    ).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("repos/does/not-exist");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(storedNames()).toEqual(["facebook/react"]);
    expect(
      screen.getByPlaceholderText("Digite o nome do repositório"),
    ).toHaveValue("does/not-exist");
  });

  it("clears the error message after a successful search", async () => {
    get.mockResolvedValue({ data: react });

    renderDashboard();
    fireEvent.click(screen.getByRole("button", { name: "Pesquisar" }));

    expect(
      screen.getByText("Digite o autor/nome do repositório"),
    ).toBeInTheDocument();

    search("facebook/react");

    expect(await screen.findByText("facebook/react")).toBeInTheDocument();
    expect(
      screen.queryByText("Digite o autor/nome do repositório"),
    ).not.toBeInTheDocument();
  });

  it("does not add the same repository twice", async () => {
    localStorage.setItem(storageKey, JSON.stringify([react]));
    get.mockResolvedValue({ data: react });

    renderDashboard();
    search("Facebook/React");

    const input = screen.getByPlaceholderText("Digite o nome do repositório");

    await vi.waitFor(() => expect(input).toHaveValue(""));
    expect(get).toHaveBeenCalledWith("repos/Facebook/React");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(storedNames()).toEqual(["facebook/react"]);
  });
});
