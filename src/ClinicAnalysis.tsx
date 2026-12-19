import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Download,
  Plus,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { User } from "firebase/auth";
import { db } from "./firebase";

type Props = {
  user: User | null;
  lang: "sw" | "en";
  onLogin: () => void;
  onNotice: (message: string) => void;
};

type Clinic = {
  id: string;
  name: string;
  ownerUid?: string;
};

type Appointment = {
  id: string;
  status?: string;
  service?: string;
  preferredDate?: string;
  createdAt?: any;
  clinicId?: string;
  clinicName?: string;
};

type Entry = {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description?: string;
  entryDate: string;
  clinicId: string;
  ownerUid: string;
  createdAt?: any;
};

const money = (n: number) =>
  new Intl.NumberFormat("en-TZ", {
    style: "currency",
    currency: "TZS",
    maximumFractionDigits: 0,
  }).format(n);

const today = () => new Date().toISOString().slice(0, 10);

export default function ClinicAnalysis({
  user,
  lang,
  onLogin,
  onNotice,
}: Props) {
  const sw = lang === "sw";

  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [clinicId, setClinicId] = useState("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [period, setPeriod] = useState("month");

  const [form, setForm] = useState({
    type: "income" as "income" | "expense",
    amount: "",
    category: "consultation",
    description: "",
    entryDate: today(),
  });

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "clinics"),
      where("ownerUid", "==", user.uid)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs.map(
          (document) =>
            ({
              id: document.id,
              ...document.data(),
            }) as Clinic
        );

        setClinics(rows);

        setClinicId((old) =>
          rows.some((clinic) => clinic.id === old)
            ? old
            : rows[0]?.id || ""
        );

        setLoading(false);
        setError("");
      },
      (e) => {
        setLoading(false);
        setError(
          e.code === "permission-denied"
            ? sw
              ? "Ruhusa za kusoma kliniki hazijawezeshwa."
              : "Clinic read permission is not enabled."
            : e.message
        );
      }
    );
  }, [user, sw]);

  useEffect(() => {
    if (!user || !clinicId) {
      setAppointments([]);
      setEntries([]);
      return;
    }

    const aq = query(
      collection(db, "appointments"),
      where("clinicOwnerUid", "==", user.uid)
    );

    const eq = query(
      collection(db, "clinicFinanceEntries"),
      where("ownerUid", "==", user.uid),
      where("clinicId", "==", clinicId),
      orderBy("entryDate", "desc")
    );

    const u1 = onSnapshot(
      aq,
      (snapshot) =>
        setAppointments(
          snapshot.docs
            .map(
              (document) =>
                ({
                  id: document.id,
                  ...document.data(),
                }) as Appointment
            )
            .filter(
              (appointment) =>
                !appointment.clinicId ||
                appointment.clinicId === clinicId
            )
        ),
      (e) => setError(e.message)
    );

    const u2 = onSnapshot(
      eq,
      (snapshot) =>
        setEntries(
          snapshot.docs.map(
            (document) =>
              ({
                id: document.id,
                ...document.data(),
              }) as Entry
          )
        ),
      (e) =>
        setError(
          e.code === "permission-denied"
            ? sw
              ? "Sheria za fedha hazijawezeshwa bado."
              : "Finance Firestore rules are not enabled yet."
            : e.message
        )
    );

    return () => {
      u1();
      u2();
    };
  }, [user, clinicId, sw]);

  const filtered = useMemo(() => {
    const now = new Date();
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    if (period === "all") return entries;

    const yearStart = new Date(now.getFullYear(), 0, 1);
    const cutoff = period === "month" ? start : yearStart;

    return entries.filter((entry) => {
      const date = new Date(`${entry.entryDate}T00:00:00`);

      return (
        !Number.isNaN(date.getTime()) &&
        date >= cutoff &&
        date <= now
      );
    });
  }, [entries, period]);

  const stats = useMemo(() => {
    const income = filtered
      .filter((entry) => entry.type === "income")
      .reduce((sum, entry) => sum + entry.amount, 0);

    const expense = filtered
      .filter((entry) => entry.type === "expense")
      .reduce((sum, entry) => sum + entry.amount, 0);

    const complete = appointments.filter(
      (appointment) => appointment.status === "completed"
    ).length;

    return {
      income,
      expense,
      balance: income - expense,
      total: appointments.length,
      completed: complete,
      pending: appointments.filter(
        (appointment) => appointment.status === "requested"
      ).length,
      confirmed: appointments.filter(
        (appointment) => appointment.status === "confirmed"
      ).length,
    };
  }, [filtered, appointments]);

  async function submit(e: FormEvent) {
    e.preventDefault();

    const amount = Number(form.amount);

    if (
      !clinicId ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > 100000000000
    ) {
      onNotice(
        sw ? "Weka kiasi sahihi." : "Enter a valid amount."
      );
      return;
    }

    setSaving(true);

    try {
      await addDoc(collection(db, "clinicFinanceEntries"), {
        ownerUid: user!.uid,
        clinicId,
        type: form.type,
        amount,
        category: form.category,
        description: form.description.trim().slice(0, 180),
        entryDate: form.entryDate,
        createdAt: serverTimestamp(),
        source: "manual_entry",
        verifiedPayment: false,
      });

      setForm({
        ...form,
        amount: "",
        description: "",
      });

      onNotice(
        sw ? "Rekodi imehifadhiwa." : "Entry saved."
      );
    } catch (err) {
      onNotice(
        (err as Error).message || "Could not save entry."
      );
    } finally {
      setSaving(false);
    }
  }

  function exportCsv() {
    const rows = [
      ["Date", "Type", "Category", "Amount_TZS", "Description"],
      ...filtered.map((entry) => [
        entry.entryDate,
        entry.type,
        entry.category,
        String(entry.amount),
        entry.description || "",
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map(
            (value) =>
              '"' + String(value).replace(/"/g, '""') + '"'
          )
          .join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], {
        type: "text/csv;charset=utf-8",
      })
    );

    const a = document.createElement("a");
    a.href = url;
    a.download = "tabasamu-clinic-finance.csv";
    a.click();

    URL.revokeObjectURL(url);
  }

  if (!user) {
    return (
      <section className="section page-section">
        <div className="clinic-manager-empty">
          <BarChart3 />
          <h2>
            {sw
              ? "Takwimu za biashara ya kliniki"
              : "Clinic business analytics"}
          </h2>
          <p>
            {sw ? "Ingia ili kuendelea." : "Sign in to continue."}
          </p>
          <button className="primary" onClick={onLogin}>
            {sw ? "Ingia" : "Sign in"}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="section page-section clinic-analytics">
      <header className="clinic-analytics-head">
        <div>
          <span className="eyebrow">
            TABASAMU • V4 PART 3
          </span>

          <h1>
            {sw
              ? "Takwimu na Fedha za Kliniki"
              : "Clinic Analytics & Finance"}
          </h1>

          <p>
            {sw
              ? "Fuatilia miadi, mapato na matumizi ya kliniki yako."
              : "Monitor appointments, recorded income and expenses for your clinic."}
          </p>
        </div>

        <span className="clinic-analytics-mark">
          <BarChart3 />
        </span>
      </header>

      <div className="clinic-analytics-alert">
        <ShieldCheck />

        <div>
          <b>
            {sw
              ? "Taarifa za kifedha zilizoingizwa kwa mkono"
              : "Manually recorded financial data"}
          </b>

          <p>
            {sw
              ? "Mapato na matumizi hapa ni rekodi ulizoingiza mwenyewe, si uthibitisho wa malipo ya simu au benki. Usitumie dashibodi hii kama daftari rasmi la hesabu bila uhakiki wa mhasibu."
              : "Income and expenses are manual records, not verified mobile-money or bank transactions. Do not treat this dashboard as an audited accounting system."}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="clinic-manager-empty">
          <RefreshCw className="spin" />
          <p>{sw ? "Inapakia…" : "Loading…"}</p>
        </div>
      ) : error ? (
        <div className="clinic-manager-error">
          <AlertTriangle />
          <div>
            <b>
              {sw
                ? "Dashibodi haijaunganishwa"
                : "Dashboard connection issue"}
            </b>
            <p>{error}</p>
          </div>
        </div>
      ) : clinics.length === 0 ? (
        <div className="clinic-manager-empty">
          <Wallet />
          <h3>
            {sw
              ? "Hakuna kliniki iliyounganishwa"
              : "No linked clinic"}
          </h3>
          <p>
            {sw
              ? "Msimamizi lazima aunganishe akaunti yako na kliniki iliyothibitishwa."
              : "An administrator must link your account to a verified clinic."}
          </p>
        </div>
      ) : (
        <>
          <div className="clinic-analytics-toolbar">
            <label>
              {sw ? "Chagua kliniki" : "Select clinic"}

              <select
                value={clinicId}
                onChange={(e) => setClinicId(e.target.value)}
              >
                {clinics.map((clinic) => (
                  <option key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              {sw ? "Kipindi" : "Period"}

              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
              >
                <option value="month">
                  {sw ? "Mwezi huu" : "This month"}
                </option>
                <option value="year">
                  {sw ? "Mwaka huu" : "This year"}
                </option>
                <option value="all">
                  {sw ? "Tangu mwanzo" : "All time"}
                </option>
              </select>
            </label>

            <button className="secondary" onClick={exportCsv}>
              <Download size={15} />
              {sw ? "Pakua CSV" : "Export CSV"}
            </button>
          </div>

          <div className="clinic-analytics-stats">
            <article>
              <span><TrendingUp /></span>
              <small>
                {sw ? "Mapato yaliyorekodiwa" : "Recorded income"}
              </small>
              <b>{money(stats.income)}</b>
            </article>

            <article>
              <span><TrendingDown /></span>
              <small>
                {sw ? "Matumizi yaliyorekodiwa" : "Recorded expenses"}
              </small>
              <b>{money(stats.expense)}</b>
            </article>

            <article>
              <span><Wallet /></span>
              <small>
                {sw
                  ? "Tofauti ya mapato na matumizi"
                  : "Income minus expenses"}
              </small>
              <b className={stats.balance < 0 ? "negative" : ""}>
                {money(stats.balance)}
              </b>
            </article>

            <article>
              <span><CalendarDays /></span>
              <small>
                {sw ? "Jumla ya miadi" : "Total appointments"}
              </small>
              <b>{stats.total}</b>
            </article>
          </div>

          <div className="clinic-analytics-lower">
            <article className="clinic-analytics-card">
              <div className="clinic-analytics-card-title">
                <div>
                  <h2>
                    {sw
                      ? "Muhtasari wa miadi"
                      : "Appointment overview"}
                  </h2>
                  <p>
                    {sw
                      ? "Takwimu za miadi ya kliniki iliyochaguliwa."
                      : "Appointment activity for the selected clinic."}
                  </p>
                </div>
                <CheckCircle2 />
              </div>

              <div className="clinic-analytics-appointment-grid">
                <div>
                  <b>{stats.pending}</b>
                  <small>{sw ? "Mapya" : "Requested"}</small>
                </div>

                <div>
                  <b>{stats.confirmed}</b>
                  <small>
                    {sw ? "Yaliyothibitishwa" : "Confirmed"}
                  </small>
                </div>

                <div>
                  <b>{stats.completed}</b>
                  <small>
                    {sw ? "Yaliyokamilika" : "Completed"}
                  </small>
                </div>
              </div>

              <p className="clinic-analytics-muted">
                {sw
                  ? "Miadi huhesabiwa kwa kutumia hali iliyopo kwenye mfumo; si mapato yaliyopatikana."
                  : "Appointments are counted by their current status; they are not treated as earned revenue."}
              </p>
            </article>

            <article className="clinic-analytics-card">
              <div className="clinic-analytics-card-title">
                <div>
                  <h2>
                    {sw
                      ? "Ongeza rekodi ya fedha"
                      : "Add financial entry"}
                  </h2>
                  <p>
                    {sw
                      ? "Ingiza mapato au matumizi yaliyotokea."
                      : "Record income or an expense."}
                  </p>
                </div>
                <CircleDollarSign />
              </div>

              <form
                className="clinic-finance-form"
                onSubmit={submit}
              >
                <label>
                  {sw ? "Aina ya rekodi" : "Entry type"}

                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value as "income" | "expense",
                      })
                    }
                  >
                    <option value="income">
                      {sw ? "Mapato" : "Income"}
                    </option>
                    <option value="expense">
                      {sw ? "Matumizi" : "Expense"}
                    </option>
                  </select>
                </label>

                <label>
                  {sw ? "Kiasi (TZS)" : "Amount (TZS)"}

                  <input
                    required
                    type="number"
                    min="1"
                    max="100000000000"
                    step="1"
                    inputMode="numeric"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                  />
                </label>

                <label>
                  {sw ? "Kategoria" : "Category"}

                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    {(form.type === "income"
                      ? ["consultation", "treatment", "product", "course", "other"]
                      : ["supplies", "salary", "rent", "utilities", "equipment", "other"]
                    ).map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  {sw ? "Tarehe" : "Date"}

                  <input
                    required
                    type="date"
                    max={today()}
                    value={form.entryDate}
                    onChange={(e) =>
                      setForm({ ...form, entryDate: e.target.value })
                    }
                  />
                </label>

                <label className="wide">
                  {sw
                    ? "Maelezo (si lazima)"
                    : "Description (optional)"}

                  <input
                    maxLength={180}
                    value={form.description}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        description: e.target.value,
                      })
                    }
                  />
                </label>

                <button className="primary" disabled={saving}>
                  <Plus size={15} />
                  {saving
                    ? sw
                      ? "Inahifadhi…"
                      : "Saving…"
                    : sw
                      ? "Hifadhi rekodi"
                      : "Save entry"}
                </button>
              </form>
            </article>
          </div>

          <article className="clinic-analytics-card clinic-finance-ledger">
            <div className="clinic-analytics-card-title">
              <div>
                <h2>
                  {sw ? "Rekodi za fedha" : "Financial ledger"}
                </h2>
                <p>
                  {sw
                    ? "Rekodi za kipindi ulichochagua."
                    : "Entries for the selected period."}
                </p>
              </div>
            </div>

            {filtered.length === 0 ? (
              <p className="clinic-analytics-muted">
                {sw
                  ? "Bado hakuna rekodi za fedha."
                  : "No financial entries yet."}
              </p>
            ) : (
              <div className="clinic-finance-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{sw ? "Tarehe" : "Date"}</th>
                      <th>{sw ? "Aina" : "Type"}</th>
                      <th>{sw ? "Kategoria" : "Category"}</th>
                      <th>{sw ? "Kiasi" : "Amount"}</th>
                      <th>{sw ? "Maelezo" : "Description"}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.entryDate}</td>
            

                        <td>{entry.type === "income" ? (sw ? "Mapato" : "Income") : (sw ? "Matumizi" : "Expense")}</td>
                        <td>{entry.category}</td>
                        <td>{money(entry.amount)}</td>
                        <td>{entry.description || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </>
      )}
    </section>
  );
}