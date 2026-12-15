
import { useEffect, useState } from "react";
import { X, ImageIcon } from "lucide-react";
import { btn } from "../../../components/ui";

export default function UploadSlipModal({
  orderId,
  onClose,
  onSubmit,
}: {
  orderId: string;
  onClose: () => void;
  onSubmit: (file: File) => Promise<void>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  const maxFileSize = 5 * 1024 * 1024;

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [file]);

  const pick = (selectedFile?: File) => {
    if (!selectedFile) return;

    setError("");

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }

    if (selectedFile.size > maxFileSize) {
      setError("The image must not exceed 5 MB.");
      return;
    }

    setFile(selectedFile);
  };

  const submit = async () => {
    if (!file || isSubmitting) return;

    setIsSubmitting(true);
    setError("");

    try {
      await onSubmit(file);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload your payment slip."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-rtu-navy/50 p-4"
      onClick={isSubmitting ? undefined : onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl bg-white"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <div>
            <h3 className="text-lg font-bold">Upload stamped slip</h3>
            <div className="font-mono text-xs text-muted">{orderId}</div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="cursor-pointer rounded p-1 text-muted hover:bg-paper disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-5">
          <label
            htmlFor="payment-slip-file"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              pick(e.dataTransfer.files[0]);
            }}
            className="grid w-full cursor-pointer place-items-center overflow-hidden rounded-lg border-2 border-dashed border-rtu-blue/30 bg-rtu-sky/40 text-center hover:border-rtu-blue"
          >
            {preview ? (
              <img
                src={preview}
                alt="Payment slip preview"
                className="max-h-64 w-full object-contain"
              />
            ) : (
              <div className="px-4 py-10 text-sm text-muted">
                <ImageIcon
                  className="mx-auto mb-2 text-rtu-blue"
                  size={32}
                />
                <b className="text-rtu-blue">
                  Click to choose a photo
                </b>{" "}
                or drag it here

                <div className="mt-1 text-xs">
                  JPG, PNG, or WebP · Maximum 5 MB
                </div>
              </div>
            )}
          </label>

          <input
            id="payment-slip-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            disabled={isSubmitting}
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          {file && (
            <div className="mt-2 truncate text-xs text-muted">
              {file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <p className="mt-3 text-xs text-muted">
            Make sure the cashier's stamp and payment details are clearly readable.
          </p>
        </div>

        <div className="flex justify-end gap-2 border-t border-line bg-paper px-5 py-3.5">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className={btn.ghost}
          >
            Cancel
          </button>

          <button
            disabled={!file || isSubmitting}
            onClick={submit}
            className={btn.primary}
          >
            {isSubmitting ? "Uploading..." : "Submit for verification"}
          </button>
        </div>
      </div>
    </div>
  );
}
