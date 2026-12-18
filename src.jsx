import React, { useState as use, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
function saved(key, initial) {
  const [v, set] = use(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {}
  }, [v]);
  return [v, set];
}
createRoot(document.getElementById("root")).render(<App />);
import {
  Orbit,
  LayoutGrid,
  Users,
  Contact,
  Plus,
  Search,
  ArrowUpRight,
  BriefcaseBusiness,
  Target,
  CircleDollarSign,
  X,
  Trash2,
} from "lucide-react";
const stages = ["Lead", "Proposal", "Won", "Lost"],
  pages = ["Overview", "Clients", "Team"],
  icons = [LayoutGrid, Contact, Users],
  staff = ["Maya Chen", "Luca Rossi", "Eli Morgan", "Noor Aziz"];
const start = [
  "Forma Studio",
  "Northstar",
  "Kite Labs",
  "Alpine Co.",
  "Studio Mint",
  "Helio Energy",
  "Aster",
  "Onda",
  "Arc Media",
  "Bento",
  "Palm",
  "Nexus",
  "Forma Labs",
  "West",
  "Greenline",
  "Mio",
  "Edge",
  "Apex",
].map((name, i) => ({
  name,
  id: i + 1,
  value: [8200, 6400, 4100, 14900, 5200, 7400, 3980, 8700, 11200][i % 9],
  owner: staff[i % 4],
  stage: stages[[2, 1, 0, 2, 1, 3, 2, 0, 2][i % 9]],
  month: 5 - Math.floor(i / 3),
}));
const money = (n) => "$" + n.toLocaleString("en-US"),
  sum = (rows) => rows.reduce((s, r) => s + r.value, 0),
  won = (r) => r.stage === "Won",
  open = (r) => ["Lead", "Proposal"].includes(r.stage),
  months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
function App() {
  const [db, update] = saved("orbit.v1", { staff, rows: start }),
    [tab, go] = use(0),
    [q, search] = use(""),
    [status, filter] = use("All stages"),
    [edit, form] = use(null),
    [error, warn] = use("");
  const { rows, staff: team } = db,
    people = tab === 2;
  const list = (people ? team : rows).filter(
    (v) =>
      (people ? v : v.name + " " + v.owner)
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (people || status === "All stages" || status === v.stage),
  );
  const chart = months.map((m, i) =>
    sum(rows.filter((r) => r.month === i && won(r))),
  );
  function nav(i) {
    go(i);
    search("");
    filter("All stages");
  }
  function save(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    data.name = data.name.trim();
    if (!data.name) return warn("Enter a name.");
    if (people) {
      if (
        team.some(
          (t) => t.toLowerCase() === data.name.toLowerCase() && t !== edit.name,
        )
      )
        return warn("Name already in use.");
      update({
        staff: edit.name
          ? team.map((t) => (t === edit.name ? data.name : t))
          : [...team, data.name],
        rows: rows.map((r) =>
          r.owner === edit.name ? { ...r, owner: data.name } : r,
        ),
      });
    } else {
      const record = {
        ...data,
        id: edit.id || Date.now(),
        value: +data.value,
        month: +data.month,
      };
      update({
        ...db,
        rows: edit.id
          ? rows.map((r) => (r.id === edit.id ? record : r))
          : [record, ...rows],
      });
    }
    form(null);
    nav(tab);
  }
  function remove() {
    if (people && rows.some((r) => r.owner === edit.name))
      return warn("Reassign this person’s clients first.");
    if (window.confirm("Remove " + edit.name + "?")) {
      update(
        people
          ? { ...db, staff: team.filter((n) => n !== edit.name) }
          : { ...db, rows: rows.filter((r) => r.id !== edit.id) },
      );
      form(null);
    }
  }
  function modal(v) {
    warn("");
    form(v);
  }
  return (
    <>
      <aside>
        <b>
          <Orbit size={31} />
          Orbit
        </b>
        {pages.map((t, i) => {
          const Icon = icons[i];
          return (
            <button
              key={t}
              className={tab === i ? "on" : ""}
              onClick={() => nav(i)}
            >
              <Icon size={18} />
              {t}
            </button>
          );
        })}
        <span>
          Workspace demo
          <br />
          Local data only
        </span>
      </aside>
      <main>
        <header>
          <div>
            <small>Workspace　/　{pages[tab]}</small>
            <h1>{tab ? pages[tab] : "Sales overview"}</h1>
          </div>
          <button className="blue" onClick={() => modal({})}>
            <Plus size={17} /> Add {people ? "member" : "client"}
          </button>
        </header>
        {!tab && (
          <>
            <section>
              {[
                [CircleDollarSign, "Revenue", money(sum(rows.filter(won)))],
                [
                  BriefcaseBusiness,
                  "Open pipeline",
                  money(sum(rows.filter(open))),
                ],
                [
                  Target,
                  "Deals won",
                  rows.filter(won).length + " / " + rows.length,
                ],
              ].map(([Icon, title, n]) => (
                <div key={title}>
                  <Icon size={19} />
                  {title}
                  <strong>{n}</strong>
                </div>
              ))}
            </section>
            <div className="reports">
              <article>
                <h3>Revenue by month</h3>
                <div className="chart">
                  {chart.map((v, i) => (
                    <div key={i}>
                      <small>{money(v)}</small>
                      <i
                        style={{
                          height: Math.max(
                            1,
                            (v / Math.max(1, ...chart)) * 115,
                          ),
                        }}
                      />
                      {months[i]}
                    </div>
                  ))}
                </div>
              </article>
              <article>
                <h3>Deal stages</h3>
                {stages.map((s, i) => {
                  const n = rows.filter((r) => r.stage === s).length;
                  return (
                    <button
                      className="stage"
                      key={s}
                      onClick={() => {
                        nav(1);
                        filter(s);
                      }}
                    >
                      <em className={"s" + i} />
                      {s}
                      <b>{n}</b>
                      <ArrowUpRight size={16} />
                    </button>
                  );
                })}
              </article>
            </div>
          </>
        )}
        <article>
          <header>
            <h3>{people ? "Team members" : "Client directory"}</h3>
            <label>
              <Search size={16} />
              <input
                type="search"
                placeholder="Search"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            {!people && (
              <select
                aria-label="Stage filter"
                value={status}
                onChange={(e) => filter(e.target.value)}
              >
                {["All stages", ...stages].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
          </header>
          <div className="table">
            <div className="tr">
              {(people
                ? ["Name", "Clients", "Revenue", "Pipeline"]
                : ["Company", "Owner", "Deal value", "Stage"]
              ).map((s) => (
                <small key={s}>{s}</small>
              ))}
            </div>
            {list.map((r) => {
              const my = people ? rows.filter((v) => v.owner === r) : [],
                name = people ? r : r.name;
              return (
                <button
                  className="tr"
                  key={r.id || r}
                  onClick={() => modal(people ? { name: r } : r)}
                >
                  <b>
                    <i>{name.charAt(0)}</i>
                    {name}
                  </b>
                  {people ? (
                    <>
                      <span>{my.length}</span>
                      <span>{money(sum(my.filter(won)))}</span>
                      <span>{money(sum(my.filter(open)))}</span>
                    </>
                  ) : (
                    <>
                      <span>{r.owner}</span>
                      <span>{money(r.value)}</span>
                      <span className={"pill s" + stages.indexOf(r.stage)}>
                        {r.stage}
                      </span>
                    </>
                  )}
                  <ArrowUpRight size={16} />
                </button>
              );
            })}
          </div>
          {!list.length && (
            <p>No results. Try another search or add a record.</p>
          )}
        </article>
        <footer>
          Demo workspace · January – June　
          <button
            onClick={() => {
              if (confirm("Replace local edits with sample data?")) {
                update({ staff, rows: start });
                nav(0);
              }
            }}
          >
            Reset data
          </button>
        </footer>
      </main>
      {edit && (
        <div className="mask">
          <form onSubmit={save}>
            <header>
              <h2>
                {edit.name ? "Edit" : "Add"} {people ? "member" : "client"}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => form(null)}
              >
                <X />
              </button>
            </header>
            <label>
              Name
              <input
                name="name"
                autoFocus
                defaultValue={edit.name}
                maxLength="36"
                required
              />
            </label>
            {!people && (
              <>
                <label>
                  Deal value ($)
                  <input
                    name="value"
                    type="number"
                    defaultValue={edit.value}
                    min="0"
                    max="9999999"
                    required
                  />
                </label>
                {[
                  [team, "Owner", "owner"],
                  [stages, "Stage", "stage"],
                  [months, "Month", "month"],
                ].map(([arr, t, k]) => (
                  <label key={k}>
                    {t}
                    <select
                      name={k}
                      required
                      defaultValue={edit[k] ?? (k === "month" ? 5 : arr[0])}
                    >
                      {arr.map((x, i) => (
                        <option key={x} value={k === "month" ? i : x}>
                          {x}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
                {!team.length && <p>Please add a team member first.</p>}
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <header>
              <button className="blue">Save changes</button>
              {edit.name && (
                <button type="button" onClick={remove}>
                  <Trash2 size={17} /> Remove
                </button>
              )}
            </header>
          </form>
        </div>
      )}
    </>
  );
}
