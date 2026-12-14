import { useLicenses } from "../context/LicenseContext";
import { money, monthlyCost } from "../utils/helpers";
import RatesTable from "../components/RatesTable";

const BASE = import.meta.env.VITE_RATES_URL || "https://api.frankfurter.dev/v1/latest";

export default function Currency() {
  const { licenses } = useLicenses();
  const total = licenses.reduce((sum, l) => sum + monthlyCost(l), 0);
  return (
    <>
      <div className="page-head"><h1>Currency</h1></div>
      <p className="muted lead">Your monthly spend of {money(total)} in other currencies.</p>
      <RatesTable url={`${BASE}?base=USD&symbols=INR,EUR,GBP,JPY`} usd={total} />
    </>
  );
}
