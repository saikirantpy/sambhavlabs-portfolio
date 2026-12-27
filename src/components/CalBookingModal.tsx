import { createPortal } from "react-dom";
import React, { useEffect, useState } from "react";

interface CalBookingModalProps {
  /** Example: "saikiran/mock-walkthrough" */
  calLink: string;
  buttonLabel: string;
  subtitle?: string;
  buttonClassName?: string;
}

export const CalBookingModal: React.FC<CalBookingModalProps> = ({
  calLink,
  buttonLabel,
  subtitle,
  buttonClassName = "btn-secondary",
}) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <button
          type="button"
          className={buttonClassName}
          onClick={() => setOpen(true)}
        >
          {buttonLabel}
        </button>
        {subtitle && (
          <span style={{ fontSize: "12px", color: "#526065" }}>{subtitle}</span>
        )}
      </div>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(23, 28, 30, 0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
              zIndex: 99999,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: "820px",
                height: "85vh",
                background: "#ffffff",
                borderRadius: "16px",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                boxShadow: "0 24px 60px rgba(0, 0, 0, 0.3)",
              }}
            >
              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid rgba(23,28,30,0.1)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  className="font-mono-tech"
                  style={{ fontSize: "12px", fontWeight: 600, color: "#171c1e" }}
                >
                  {buttonLabel}
                </span>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: "4px 10px", fontSize: "12px" }}
                  onClick={() => setOpen(false)}
                >
                  Close
                </button>
              </div>
              <iframe
                src={`https://cal.com/${calLink}?embed=true`}
                title={buttonLabel}
                style={{ width: "100%", flex: 1, border: "none" }}
                loading="lazy"
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
};