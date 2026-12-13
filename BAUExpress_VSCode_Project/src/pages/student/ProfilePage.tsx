
import { useState } from "react";
import { Pencil } from "lucide-react";
import { useStore } from "../../app/store";
import { btn, Input, Select } from "../../components/ui";
import type { Campus, User } from "../../data";

const sizeOptions = ["XS", "S", "M", "L", "XL", "2XL"];

export default function ProfilePage() {
  const { user: currentUser, updateUser, notify } = useStore();
  const user = currentUser!;

  const onSave = (u: User) => {
    updateUser(u);
    notify("Profile updated");
  };

  const [edit, setEdit] = useState(false);
  const [f, setF] = useState(user);

  const storageKey = `bauexpress-size-${user.studentNo}`;

  const [savedSize, setSavedSize] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(storageKey);
  });

  const [selectedSize, setSelectedSize] = useState(savedSize ?? "");

  const saveSizePreference = () => {
    if (!selectedSize) {
      notify("Please select a size first");
      return;
    }

    localStorage.setItem(storageKey, selectedSize);
    setSavedSize(selectedSize);
    notify("Size preference saved");
  };

  const rows: [string, string][] = [
    ["Student number", user.studentNo],
    ["First name", user.firstName],
    ["Middle name", user.middleName || "—"],
    ["Last name", user.lastName],
    ["Campus", user.campus],
    ["College / Institute", user.college],
    ["Program", user.program],
  ];

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-rtu-navy">
          Profile Details
        </h1>

        {!edit && (
          <button
            onClick={() => setEdit(true)}
            className={btn.outline + " !py-2"}
          >
            <Pencil size={15} /> Edit
          </button>
        )}
      </div>

      <div className="mt-4 rounded-lg border border-line bg-white p-5 md:p-6">
        {!edit ? (
          <dl className="divide-y divide-line">
            {rows.map(([k, v]) => (
              <div
                key={k}
                className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]"
              >
                <dt className="text-sm text-muted">{k}</dt>
                <dd
                  className={
                    k === "Student number"
                      ? "font-mono font-semibold"
                      : "font-bold"
                  }
                >
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSave(f);
              setEdit(false);
            }}
            className="grid gap-4"
          >
            <Input
              label="Student number"
              hint="contact BAO to change"
              value={f.studentNo}
              disabled
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="First name"
                required
                value={f.firstName}
                onChange={(e) =>
                  setF({ ...f, firstName: e.target.value })
                }
              />

              <Input
                label="Middle name"
                value={f.middleName}
                onChange={(e) =>
                  setF({ ...f, middleName: e.target.value })
                }
              />

              <Input
                label="Last name"
                required
                value={f.lastName}
                onChange={(e) =>
                  setF({ ...f, lastName: e.target.value })
                }
              />
            </div>

            <Select
              label="Campus"
              value={f.campus}
              onChange={(e) =>
                setF({ ...f, campus: e.target.value as Campus })
              }
            >
              <option>Pasig</option>
              <option>Mandaluyong</option>
            </Select>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setF(user);
                  setEdit(false);
                }}
                className={btn.ghost}
              >
                Cancel
              </button>

              <button className={btn.primary}>
                Save changes
              </button>
            </div>
          </form>
        )}
      </div>

      <p className="mt-3 text-xs text-muted">
        College and program can only be updated by the BAO office.
      </p>

      {/* Saved Size Preference */}
      <div className="mt-5 rounded-lg border border-line bg-white p-5 md:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-rtu-navy">
            Saved Size Preference
          </h2>

          <span className="rounded-md bg-blue-50 px-5 py-2 text-sm font-bold text-rtu-navy">
            {savedSize || "Not set"}
          </span>
        </div>

        <p className="mt-3 text-sm text-muted">
          Save your usual uniform size so you can refer to it when placing an order.
        </p>

        <div className="mt-5">
          <p className="mb-3 text-sm font-bold text-rtu-navy">
            Select preferred size
            <span className="ml-2 text-muted">·</span>
            <span className="ml-2 text-rtu-navy">
              {selectedSize || "Not set"}
            </span>
          </p>

          <div className="flex flex-wrap gap-2">
            {sizeOptions.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`min-w-12 rounded-md border px-4 py-2.5 text-sm font-bold transition ${
                  selectedSize === size
                    ? "border-rtu-navy bg-rtu-navy text-white"
                    : "border-line bg-white text-rtu-navy hover:border-rtu-navy"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-xs text-muted">
            Choose a size, then save your preference.
          </p>

          <button
            type="button"
            onClick={saveSizePreference}
            disabled={!selectedSize}
            className={`${btn.primary} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            Save preference
          </button>
        </div>

        <p className="mt-5 text-xs text-muted">
          Confirm your fit with the BAO office before ordering.
        </p>
      </div>
    </>
  );
}
