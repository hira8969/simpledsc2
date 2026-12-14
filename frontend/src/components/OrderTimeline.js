import { Check, AlertTriangle, XCircle } from "lucide-react";

const STAGES = [
  "Application Created",
  "Documents Submitted",
  "Payment Successful",
  "KYC Verification",
  "CA Submission",
  "CA Verification",
  "DSC Processing",
  "DSC Issued",
  "Token Dispatched",
  "Delivered",
  "Completed",
];

const REFUND_STAGES = [
  "Application Created",
  "Payment Successful",
  "Refunded",
];

export const OrderTimeline = ({ currentStage, orderStatus, paymentStatus }) => {
  const isRefunded =
    orderStatus === "Refunded" ||
    paymentStatus === "Refunded" ||
    currentStage === "Refunded";

  if (isRefunded) {
    return (
      <ol className="relative space-y-0" data-testid="order-timeline">
        {REFUND_STAGES.map((s, i) => {
          const isLast = i === REFUND_STAGES.length - 1;
          return (
            <li key={s} className="flex gap-3 pb-5 last:pb-0 relative">
              {!isLast && (
                <span className="absolute left-[13px] top-7 h-full w-0.5 bg-purple-500" />
              )}
              <span
                className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                  isLast
                    ? "bg-rose-600 border-rose-600 text-white"
                    : "bg-purple-600 border-purple-600 text-white"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <div className="pt-0.5">
                <p className={`text-sm font-semibold ${isLast ? "text-rose-700" : "text-navy-900"}`}>{s}</p>
                {isLast && <p className="text-xs text-rose-600">Refund processed</p>}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  const isPaymentFailed =
    currentStage === "Payment Unsuccessful" ||
    orderStatus === "Payment Failed" ||
    paymentStatus === "Payment Failed" ||
    paymentStatus === "Payment Dropped";

  if (isPaymentFailed) {
    const failedStages = ["Application Created", "Documents Submitted", "Payment Unsuccessful"];
    return (
      <ol className="relative space-y-0" data-testid="order-timeline">
        {failedStages.map((s, i) => {
          const isLast = i === failedStages.length - 1;
          return (
            <li key={s} className="flex gap-3 pb-5 last:pb-0 relative">
              {!isLast && (
                <span className="absolute left-[13px] top-7 h-full w-0.5 bg-purple-500" />
              )}
              <span
                className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                  isLast
                    ? "bg-rose-50 border-rose-500 text-rose-600"
                    : "bg-purple-600 border-purple-600 text-white"
                }`}
              >
                {isLast ? <XCircle className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
              </span>
              <div className="pt-0.5">
                <p className={`text-sm font-semibold ${isLast ? "text-rose-700" : "text-navy-900"}`}>{s}</p>
                {isLast && <p className="text-xs text-rose-600">Payment not completed</p>}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  const needsReupload =
    currentStage === "Re-upload Document Required" ||
    orderStatus === "Re-upload Required" ||
    orderStatus === "Documents Rejected";

  const paymentDone = paymentStatus === "Payment Successful";

  if (needsReupload) {
    const reuploadStages = paymentDone
      ? ["Application Created", "Documents Submitted", "Payment Successful", "Re-upload Document Required"]
      : ["Application Created", "Documents Submitted", "Re-upload Document Required"];
    return (
      <ol className="relative space-y-0" data-testid="order-timeline">
        {reuploadStages.map((s, i) => {
          const isLast = i === reuploadStages.length - 1;
          return (
            <li key={s} className="flex gap-3 pb-5 last:pb-0 relative">
              {!isLast && (
                <span className="absolute left-[13px] top-7 h-full w-0.5 bg-purple-500" />
              )}
              <span
                className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                  isLast
                    ? "bg-rose-50 border-rose-500 text-rose-600"
                    : "bg-purple-600 border-purple-600 text-white"
                }`}
              >
                {isLast ? <AlertTriangle className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
              </span>
              <div className="pt-0.5">
                <p className={`text-sm font-semibold ${isLast ? "text-rose-700" : "text-navy-900"}`}>{s}</p>
                {isLast && <p className="text-xs text-rose-600">Action required: please re-upload documents</p>}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  const idx = STAGES.indexOf(currentStage);
  const activeIdx = idx === -1 ? 0 : idx;

  return (
    <ol className="relative space-y-0" data-testid="order-timeline">
      {STAGES.map((s, i) => {
        const isPaidStepAlreadyDone = s === "Payment Successful" && paymentDone;
        const done = i < activeIdx || (isPaidStepAlreadyDone && activeIdx < 2);
        const current = i === activeIdx && !done;

        return (
          <li key={s} className="flex gap-3 pb-5 last:pb-0 relative">
            {i < STAGES.length - 1 && (
              <span className={`absolute left-[13px] top-7 h-full w-0.5 ${done ? "bg-purple-500" : "bg-slate-200"}`} />
            )}
            <span
              className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                done
                  ? "bg-purple-600 border-purple-600 text-white"
                  : current
                  ? "bg-white border-purple-600 text-purple-600"
                  : "bg-white border-slate-300 text-slate-400"
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <div className="pt-0.5">
              <p className={`text-sm font-semibold ${current ? "text-purple-700" : done ? "text-navy-900" : "text-slate-400"}`}>{s}</p>
              {current && <p className="text-xs text-slate-500">In progress</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
