import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import Pagination from "../components/Pagination";
import RatesTable from "../components/RatesTable";
import { reducer } from "../context/LicenseContext";

test("unit: offboarding releases every seat of one person", () => {
  const licenses = [{ id: "1", seats: [{ user: "Asha" }, { user: "Ravi" }] }, { id: "2", seats: [{ user: "asha" }] }];
  const next = reducer({ licenses, log: [] }, { type: "OFFBOARD", name: "Asha" });
  expect(next.licenses.flatMap((l) => l.seats)).toEqual([{ user: "Ravi" }]);
});

test("UI: pagination moves forward and blocks going before page 1", () => {
  const onChange = jest.fn();
  render(<Pagination page={1} pages={3} onChange={onChange} />);
  expect(screen.getByText("Previous")).toBeDisabled();
  fireEvent.click(screen.getByText("Next"));
  expect(onChange).toHaveBeenCalledWith(2);
});

test("integration: a failed rates request can be retried", async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ ok: false, status: 500 })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ date: "2026-12-11", rates: { EUR: 0.9 } }) });
  render(<RatesTable url="/rates" usd={100} />);
  fireEvent.click(await screen.findByText("Try again"));
  expect(await screen.findByText("EUR")).toBeInTheDocument();
});
