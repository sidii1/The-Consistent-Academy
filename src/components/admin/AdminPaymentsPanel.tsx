import { useCallback, useEffect, useMemo, useState } from "react";
import { saveAs } from "file-saver";
import { Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { auth } from "@/lib/firebase";
import { formatINR } from "@/shared/pricing";
import { buildReceiptHtml } from "@/shared/receipt";
import { dateTimeText, errorText } from "./format";
import { Button, ButtonLink, DataTable, DetailDialog, Empty, Facts, Figures, Filters, INPUT, LoadError, Loading, Panel, SearchField, Status, type Tone } from "./ui";

export interface AdminPayment {
  orderId: string;
  status: "created" | "pending" | "paid" | "failed" | "expired";
  mode: "test" | "live";
  productId: string;
  productName: string;
  listPrice: number;
  discountLabel: string | null;
  discountAmount: number;
  amount: number;
  customer: { name: string; email: string; phone: string };
  details: { label: string; value: string }[];
  receiptNo: string | null;
  paymentId: string | null;
  method: string | null;
  paidAt: string | null;
  failureReason: string | null;
  emailStatus: "pending" | "sent" | "failed" | null;
  createdAt: number | null;
}

type StatusFilter = "paid" | "all" | "unpaid";

const STATUS: Record<AdminPayment["status"], { label: string; tone: Tone }> = {
  paid: { label: "Paid", tone: "good" },
  pending: { label: "Not paid", tone: "muted" },
  created: { label: "Not paid", tone: "muted" },
  failed: { label: "Failed", tone: "bad" },
  expired: { label: "Expired", tone: "muted" },
};

const EMAIL_STATUS: Record<string, string> = { sent: "Sent", failed: "Could not be sent", pending: "Being sent" };

const when = (p: AdminPayment) => dateTimeText(p.paidAt ?? p.createdAt);

const PaymentStatus = ({ payment }: { payment: AdminPayment }) => (
  <span className="inline-flex flex-wrap items-center gap-x-2.5">
    <Status tone={STATUS[payment.status].tone}>{STATUS[payment.status].label}</Status>
    {payment.mode === "test" && <span className="text-sm font-medium text-tone-learn">Test</span>}
  </span>
);

/** Admin > Payments: every checkout, with its receipt, and an Excel export. */
export const AdminPaymentsPanel = () => {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusFilter>("paid");
  const [programme, setProgramme] = useState("");
  const [showTest, setShowTest] = useState(false);
  const [shown, setShown] = useState(DataTable.PAGE);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<AdminPayment | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch("/api/admin-payments", { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not load payments.");
      setPayments(data.payments || []);
    } catch (e) {
      setError(errorText(e, "Could not load payments."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const programmes = useMemo(
    () => Array.from(new Set(payments.map((p) => p.productName))).sort(),
    [payments]
  );

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return payments.filter((p) => {
      if (!showTest && p.mode === "test") return false;
      if (status === "paid" && p.status !== "paid") return false;
      if (status === "unpaid" && p.status === "paid") return false;
      if (programme && p.productName !== programme) return false;
      if (needle) {
        const hay = [p.customer.name, p.customer.email, p.customer.phone, p.orderId, p.receiptNo, p.paymentId]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [payments, status, programme, showTest, q]);

  // Test payments never count as money received.
  const totals = useMemo(() => {
    const paid = rows.filter((p) => p.status === "paid" && p.mode === "live");
    return { count: paid.length, sum: paid.reduce((n, p) => n + p.amount, 0) };
  }, [rows]);
  const hiddenTests = showTest ? 0 : payments.filter((p) => p.mode === "test").length;

  const exportXLSX = () => {
    const sheet = rows.map((p) => ({
      Date: when(p),
      Status: STATUS[p.status].label,
      Mode: p.mode,
      Name: p.customer.name,
      Email: p.customer.email,
      Phone: p.customer.phone,
      Programme: p.productName,
      "List price": p.listPrice,
      Discount: p.discountLabel || "",
      "Discount amount": p.discountAmount,
      "Amount paid": p.status === "paid" ? p.amount : 0,
      "Receipt no": p.receiptNo || "",
      "Razorpay payment id": p.paymentId || "",
      "Order id": p.orderId,
      Details: p.details.map((d) => `${d.label}: ${d.value}`).join("; "),
      "Email sent": p.emailStatus || "",
    }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sheet), "Payments");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `TCA_Payments_${new Date().toISOString().split("T")[0]}.xlsx`
    );
  };

  const viewReceipt = (p: AdminPayment) => {
    if (!p.receiptNo || !p.paidAt) return;
    const html = buildReceiptHtml({
      receiptNo: p.receiptNo,
      orderId: p.orderId,
      paymentId: p.paymentId || undefined,
      paidAt: p.paidAt,
      customerName: p.customer.name,
      customerEmail: p.customer.email,
      customerPhone: p.customer.phone,
      productName: p.productName,
      listPrice: p.listPrice,
      discountLabel: p.discountLabel,
      discountAmount: p.discountAmount,
      amountPaid: p.amount,
      method: p.method || undefined,
      testMode: p.mode === "test",
      details: p.details,
    });
    const w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); }
    else toast.error("The receipt was blocked. Please allow pop-ups for this site.");
  };

  return (
    <Panel
      title="Payments"
      description="Courses, programmes and paid webinars bought on the site."
      actions={
        <>
          <Button icon aria-label="Refresh" disabled={loading} onClick={load}>
            <RefreshCw size={16} aria-hidden="true" className={loading ? "animate-spin motion-reduce:animate-none" : ""} />
          </Button>
          <Button variant="primary" disabled={!rows.length} onClick={exportXLSX}>
            <Download size={16} aria-hidden="true" /> Export to Excel
          </Button>
        </>
      }
    >
      <Filters>
        <SearchField value={q} onChange={setQ} placeholder="Search name, email, phone or receipt" />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className={INPUT}>
          <option value="paid">Paid</option>
          <option value="unpaid">Not paid</option>
          <option value="all">All attempts</option>
        </select>
        <select aria-label="Programme" value={programme} onChange={(e) => setProgramme(e.target.value)} className={`${INPUT} md:max-w-[17rem] max-md:min-w-[10rem]`}>
          <option value="">All programmes</option>
          {programmes.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <label className="flex min-h-10 cursor-pointer select-none items-center gap-2 px-1 text-sm text-neo-fg max-md:min-h-11">
          <input type="checkbox" className="h-4 w-4 accent-[#5914D2]" checked={showTest} onChange={(e) => setShowTest(e.target.checked)} />
          Show test payments
        </label>
      </Filters>

      {loading && payments.length === 0 ? (
        <Loading>Loading payments…</Loading>
      ) : error ? (
        <LoadError onRetry={load}>{error}</LoadError>
      ) : (
        <>
          <Figures
            items={[
              { label: "Paid", value: totals.count },
              { label: "Collected", value: formatINR(totals.sum), tone: "text-tone-price" },
            ]}
          />
          {rows.length === 0 ? (
            <Empty>
              No payments match these filters.
              {hiddenTests > 0 && ` ${hiddenTests} test ${hiddenTests === 1 ? "payment is" : "payments are"} hidden.`}
            </Empty>
          ) : (
            <DataTable
              rows={rows}
              rowKey={(p) => p.orderId}
              onOpen={(p) => setOpen(p)}
              shown={shown}
              onShowMore={() => setShown((n) => n + DataTable.PAGE)}
              columns={[
                { label: "Customer", cell: (p) => p.customer.name },
                { label: "Programme", cell: (p) => <span className="text-neo-muted">{p.productName}</span> },
                { label: "Amount", align: "right", cell: (p) => <span className="font-semibold tabular-nums text-tone-price">{formatINR(p.amount)}</span> },
                { label: "Status", cell: (p) => <PaymentStatus payment={p} /> },
                { label: "Date", cell: (p) => <span className="whitespace-nowrap text-neo-muted">{when(p)}</span> },
              ]}
            />
          )}
        </>
      )}

      {open && (
        <DetailDialog
          title={open.customer.name}
          subtitle={open.productName}
          onClose={() => setOpen(null)}
          actions={
            <>
              {open.status === "paid" && (
                <Button variant="primary" onClick={() => viewReceipt(open)}>
                  View receipt
                </Button>
              )}
              <ButtonLink href={`mailto:${open.customer.email}`}>Email</ButtonLink>
              <ButtonLink href={`tel:${open.customer.phone.replace(/[^\d+]/g, "")}`}>Call</ButtonLink>
            </>
          }
        >
          <Facts
            items={[
              { label: "Status", value: <PaymentStatus payment={open} /> },
              { label: "Reason", value: open.status === "paid" ? null : open.failureReason },
              { label: "Amount", value: formatINR(open.amount) },
              { label: "Discount", value: open.discountLabel && `${open.discountLabel} (${formatINR(open.discountAmount)} off ${formatINR(open.listPrice)})` },
              { label: "Date", value: when(open) },
              { label: "Email", value: open.customer.email },
              { label: "Phone", value: open.customer.phone },
              ...open.details,
              { label: "Receipt", value: open.receiptNo },
              { label: "Receipt email", value: open.emailStatus && EMAIL_STATUS[open.emailStatus] },
              { label: "Paid with", value: open.method?.toUpperCase() },
              { label: "Order", value: open.orderId },
              { label: "Razorpay payment", value: open.paymentId },
            ]}
          />
        </DetailDialog>
      )}
    </Panel>
  );
};
