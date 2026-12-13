import { useRef, useState } from "react";
import { X, ImageIcon } from "lucide-react";
import { btn } from "../../../components/ui";
import { compressImage } from "../../../lib/image";

export default function UploadSlipModal({
  orderId,
  onClose,
  onSubmit,
}: {
  orderId: string;
  onClose: () => void;
  onSubmit: (img: string) => void;
}) {
  const [img, setImg] = useState<string | null>(null);
  const [name, setName] = useState("");
  const ref = useRef<HTMLInputElement>(null);

  const pick = (f?: File) => {
    if (!f) return;
    setName(f.name);
    // Compressed data URL so the photo is still there after a refresh.
    compressImage(f).then(setImg, () => setImg(URL.createObjectURL(f)));
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-rtu-navy/50 p-4"
      onClick={onClose}
    >
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-xl bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div>
            <h3 className="text-lg font-bold">Upload stamped slip</h3>
            <div className="font-mono text-xs text-muted">{orderId}</div>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded p-1 text-muted hover:bg-paper"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-5">
          <button
            onClick={() => ref.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pick(e.dataTransfer.files[0]);
            }}
            className="grid w-full cursor-pointer place-items-center overflow-hidden rounded-lg border-2 border-dashed border-rtu-blue/30 bg-rtu-sky/40 text-center hover:border-rtu-blue"
          >
            {img ? (
              <img src={img} alt="Preview" className="max-h-64 w-full object-contain" />
            ) : (
              <div className="px-4 py-10 text-sm text-muted">
                <ImageIcon className="mx-auto mb-2 text-rtu-blue" size={32} />
                <b className="text-rtu-blue">Click to choose a photo</b> or drag it here
                <div className="mt-1 text-xs">JPG or PNG · make sure the stamp is readable</div>
              </div>
            )}
          </button>
          <input
            ref={ref}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => pick(e.target.files?.[0])}
          />
          {name && <div className="mt-2 truncate text-xs text-muted">{name}</div>}
        </div>
        <div className="flex justify-end gap-2 border-t border-line bg-paper px-5 py-3.5">
          <button onClick={onClose} className={btn.ghost}>
            Cancel
          </button>
          <button disabled={!img} onClick={() => img && onSubmit(img)} className={btn.primary}>
            Submit for verification
          </button>
        </div>
      </div>
    </div>
  );
}
