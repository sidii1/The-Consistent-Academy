import { useId, useState, type FormEvent } from "react";
import { doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { companyKey, type Company, type CompanyBook } from "@/shared/companyNames";
import { errorText } from "./format";
import { Button, DetailDialog, INPUT } from "./ui";

/** Stores which name each spelling belongs to; every list and report follows at once. */
const saveNames = async (names: Map<string, string>) => {
  const batch = writeBatch(db);
  for (const [key, name] of names) batch.set(doc(db, "companyNames", key), { name, updatedAt: serverTimestamp() });
  await batch.commit();
};

const results = (n: number) => `${n} ${n === 1 ? "result" : "results"}`;

const EditCompany = ({ company, companies, onSave, onCancel, saving }: {
  company: Company;
  companies: Company[];
  onSave: (names: Map<string, string>, message: string) => void;
  onCancel: () => void;
  saving: boolean;
}) => {
  const id = useId();
  const used = company.spellings.filter((s) => s.count > 0);
  const [name, setName] = useState(company.name);
  const [picked, setPicked] = useState(new Set(used.map((s) => s.key)));
  const all = picked.size === used.length;

  const typedKey = companyKey(name);
  const other = companies.find((c) => c.id === typedKey && c.id !== company.id);
  const target = other?.name ?? name.trim();
  const ready = typedKey !== "" && picked.size > 0 && (all || typedKey !== company.id);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ready || saving) return;
    const names = new Map<string, string>();
    // The rest is stored too, so it cannot drift after the spellings that move away.
    for (const s of company.spellings) names.set(s.key, all || picked.has(s.key) ? target : company.name);
    names.set(typedKey, target);
    onSave(names, other ? `Merged into ${target}` : `Saved as ${target}`);
  };

  return (
    <form onSubmit={submit}>
      <label htmlFor={`${id}-name`} className="block text-sm font-semibold text-tone-ink">Company name</label>
      <input id={`${id}-name`} list={`${id}-list`} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="off" className={`mt-1.5 ${INPUT}`} />
      <datalist id={`${id}-list`}>
        {companies.filter((c) => c.id !== company.id).map((c) => <option key={c.id} value={c.name} />)}
      </datalist>
      <p className="mt-1.5 text-sm text-neo-muted">
        {other ? `This merges it with ${other.name}, which has ${results(other.count)}.` : "To merge it with another company, enter that company's name."}
      </p>

      {used.length > 1 && (
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold text-tone-ink">Spellings that get this name</legend>
          <p className="text-sm text-neo-muted">To split one off, tick only that one and give it its own name above.</p>
          <div className="mt-1.5 divide-y divide-[var(--admin-line)]">
            {used.map((s) => (
              <label key={s.key} className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5 text-[0.9375rem]">
                <input
                  type="checkbox"
                  className="h-4 w-4 shrink-0 accent-primary-dark"
                  checked={picked.has(s.key)}
                  onChange={(e) =>
                    setPicked((p) => {
                      const next = new Set(p);
                      if (e.target.checked) next.add(s.key);
                      else next.delete(s.key);
                      return next;
                    })
                  }
                />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{s.typed}</span>
                <span className="shrink-0 text-sm tabular-nums text-neo-muted">{results(s.count)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="mt-5 flex gap-2.5">
        <Button type="submit" variant="primary" disabled={!ready || saving}>{saving ? "Saving…" : other ? "Merge" : "Save"}</Button>
        <Button onClick={onCancel} disabled={saving}>Cancel</Button>
      </div>
    </form>
  );
};

/** Admin > Grammar tests > Company names: check, rename, merge and split the companies people typed. */
export const CompanyNamesDialog = ({ book, onClose }: { book: CompanyBook; onClose: () => void }) => {
  const { companies } = book;
  const [editing, setEditing] = useState<Company | null>(null);
  const [saving, setSaving] = useState(false);
  const unsure = companies.filter((c) => c.maybe);

  const save = async (names: Map<string, string>, message: string) => {
    setSaving(true);
    try {
      await saveNames(names);
      toast.success(message);
      setEditing(null);
    } catch (err) {
      console.error("Could not save company names:", err);
      toast.error(errorText(err, "The company name could not be saved."));
    } finally {
      setSaving(false);
    }
  };
  const nameAll = (c: Company, name: string) => new Map(c.spellings.map((s) => [s.key, name]));

  return (
    <DetailDialog
      title={editing ? `Edit ${editing.name}` : "Company names"}
      subtitle={editing ? undefined : "Different spellings are grouped under one name, and the sign-up form suggests that name to colleagues."}
      onClose={onClose}
    >
      {editing ? (
        <EditCompany key={editing.id} company={editing} companies={companies} onSave={(n, m) => void save(n, m)} onCancel={() => setEditing(null)} saving={saving} />
      ) : (
        <>
          {unsure.length > 0 && (
            <section className="mb-5 rounded-neo-btn px-4 py-3 neo-inset-sm">
              <h3 className="font-semibold text-tone-ink">Are these the same company?</h3>
              <ul className="divide-y divide-[var(--admin-line)]">
                {unsure.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
                    <p className="min-w-0 flex-1 basis-48 text-[0.9375rem] [overflow-wrap:anywhere]">
                      <b className="font-semibold">{c.name}</b> and <b className="font-semibold">{c.maybe}</b>
                    </p>
                    <div className="flex gap-2">
                      <Button disabled={saving} onClick={() => void save(nameAll(c, c.maybe!), `Merged into ${c.maybe}`)}>Merge</Button>
                      <Button variant="quiet" disabled={saving} onClick={() => void save(nameAll(c, c.name), `${c.name} stays separate`)}>Keep apart</Button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ul className="divide-y divide-[var(--admin-line)]">
            {companies.map((c) => (
              <li key={c.id} className="flex items-center gap-4 py-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-tone-ink [overflow-wrap:anywhere]">{c.name}</p>
                  <p className="text-sm text-neo-muted">{results(c.count)}</p>
                </div>
                <Button aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)}>Edit</Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </DetailDialog>
  );
};
