// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it } from "vitest";
import { CodexAccountPicker } from "./CodexAccountPicker";

const accounts = [
  { id: "a", name: "Account A", email: null, error: null },
  { id: "b", name: "Account B", email: null, error: null },
  {
    id: "expired",
    name: "Expired account",
    email: null,
    error: "Sign in again",
  },
];

function ComposerAccount() {
  const [value, setValue] = useState("");
  return (
    <CodexAccountPicker
      accounts={accounts}
      value={value}
      onChange={setValue}
      disabled={false}
    />
  );
}

afterEach(cleanup);

it("lets two composers select different saved Codex accounts", () => {
  render(
    <>
      <ComposerAccount />
      <ComposerAccount />
    </>,
  );
  const [first, second] = screen.getAllByRole<HTMLSelectElement>("combobox", {
    name: "Codex account",
  });
  expect(first?.value).toBe("");
  expect(second?.value).toBe("");
  fireEvent.change(first!, { target: { value: "a" } });
  fireEvent.change(second!, { target: { value: "b" } });
  expect(first?.value).toBe("a");
  expect(second?.value).toBe("b");
  expect(
    screen
      .getAllByRole<HTMLOptionElement>("option", { name: "Expired account" })
      .every(({ disabled }) => disabled),
  ).toBe(true);
});

it("shows a missing selection instead of silently using the default", () => {
  render(
    <CodexAccountPicker
      accounts={accounts}
      value="removed"
      onChange={() => {}}
      disabled={false}
    />,
  );
  expect(
    screen.getByRole<HTMLSelectElement>("combobox", { name: "Codex account" })
      .value,
  ).toBe("removed");
  expect(
    screen.getByRole("option", { name: "Unavailable account" }),
  ).toBeDefined();
});
