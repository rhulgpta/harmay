import { deleteItem, moveItem, saveItem, sortItems, togglePublished } from "@/app/admin/actions";
import { COLLECTIONS, getItems, type CollectionName, type Field, type Item } from "@/lib/cms";

const label = "light block text-xs uppercase tracking-wide text-[#767676]";
const input = "light mt-1 block w-full rounded-none border border-[#b2b2b2] bg-white px-2 py-1.5 text-base outline-none focus:border-black";
const small = "light cursor-pointer border border-[#b2b2b2] px-2.5 py-1 text-sm hover:border-black hover:bg-black hover:text-white disabled:cursor-default disabled:opacity-30 disabled:hover:border-[#b2b2b2] disabled:hover:bg-transparent disabled:hover:text-black";
const solid = "light cursor-pointer border border-black bg-black px-4 py-1.5 text-base text-white hover:bg-white hover:text-black";

function Fields({ fields, item }: { fields: Field[]; item?: Item }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const value = (item?.[f.name as keyof Item] as string | undefined) ?? "";
        // Stored email links carry a mailto: prefix; show the plain address when editing.
        const shown = f.kind === "url-or-email" ? value.replace(/^mailto:/, "") : value;
        return (
          <label key={f.name} className={`${label} ${f.multiline ? "sm:col-span-2" : ""}`}>
            {f.label}
            {f.required ? " (required)" : ""}
            {f.options ? (
              <select name={f.name} defaultValue={shown || (f.required ? f.options[0] : "")} className={input}>
                {!f.required && <option value="">not set</option>}
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : f.multiline ? (
              <textarea name={f.name} rows={3} defaultValue={shown} className={input} />
            ) : (
              <input name={f.name} required={f.required} defaultValue={shown} className={input} />
            )}
            {f.hint && <span className="mt-1 block normal-case tracking-normal">{f.hint}</span>}
          </label>
        );
      })}
    </div>
  );
}

/** The add, edit, delete, show/hide and ordering controls for one list. */
export async function CollectionManager({ name, error }: { name: CollectionName; error?: string }) {
  const { one, fields } = COLLECTIONS[name];
  const items = await getItems(name);
  const hasYear = (fields as Field[]).some((f) => f.name === "year");

  return (
    <div className="flex flex-col gap-10">
      {error && (
        <p role="alert" className="light border border-[#c2410c] p-3 text-sm text-[#c2410c]">
          not saved: {error}.
        </p>
      )}

      <details className="border border-[var(--rule)]">
        <summary className="light cursor-pointer px-4 py-3 text-lg">add a {one}</summary>
        <form action={saveItem.bind(null, name, null)} className="flex flex-col gap-5 border-t border-[var(--rule)] p-4">
          <Fields fields={fields} />
          <div>
            <button type="submit" className={solid}>
              add
            </button>
          </div>
        </form>
      </details>

      <section>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="light mr-auto text-lg">
            {items.length} {items.length === 1 ? "entry" : "entries"}
          </h2>
          {items.length > 1 && (
            <>
              <span className="light text-sm text-[#767676]">sort:</span>
              <form action={sortItems.bind(null, name, "title")}>
                <button className={small}>a to z</button>
              </form>
              <form action={sortItems.bind(null, name, "newest")}>
                <button className={small}>newest added first</button>
              </form>
              {hasYear && (
                <form action={sortItems.bind(null, name, "year")}>
                  <button className={small}>latest year first</button>
                </form>
              )}
            </>
          )}
        </div>

        {items.length === 0 ? (
          <p className="light border border-[var(--rule)] p-4 text-sm text-[#767676]">nothing here yet. add the first one above.</p>
        ) : (
          <ol className="border-t border-[var(--rule)]">
            {items.map((item, i) => (
              <li key={item.id} className="border-b border-[var(--rule)] py-4">
                <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="light text-lg break-words">{item.title}</p>
                    <p className="light text-sm text-[#767676]">
                      {[item.kind, item.year, item.location, item.note].filter(Boolean).join(" · ") || "no details"}
                      {!item.published && <span className="ml-2 text-[#c2410c]">hidden from the site</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <form action={moveItem.bind(null, name, item.id, -1)}>
                      <button className={small} disabled={i === 0} aria-label={`move ${item.title} up`}>
                        up
                      </button>
                    </form>
                    <form action={moveItem.bind(null, name, item.id, 1)}>
                      <button className={small} disabled={i === items.length - 1} aria-label={`move ${item.title} down`}>
                        down
                      </button>
                    </form>
                    <form action={togglePublished.bind(null, name, item.id)}>
                      <button className={small}>{item.published ? "hide" : "show"}</button>
                    </form>
                  </div>
                </div>
                <details className="mt-3">
                  <summary className="light cursor-pointer text-sm text-[#4d4d4d]">edit or delete</summary>
                  <form action={saveItem.bind(null, name, item.id)} className="mt-3 flex flex-col gap-5">
                    <Fields fields={fields} item={item} />
                    <div className="flex flex-wrap gap-3">
                      <button type="submit" className={solid}>
                        save changes
                      </button>
                      <button formAction={deleteItem.bind(null, name, item.id)} formNoValidate className={`${small} border-[#c2410c] text-[#c2410c] hover:border-[#c2410c] hover:bg-[#c2410c]`}>
                        delete this {one}
                      </button>
                    </div>
                  </form>
                </details>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
